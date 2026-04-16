import ballerina/ai;
import ballerina/http;
import ballerina/crypto;
import ballerina/uuid;
import ballerina/lang.regexp as regexp;
import ballerinax/ai.openai as openai;
import ballerina/lang.value;
import ballerina/lang.runtime as runtime;

// ---------------------------------
// Configurable values
// ---------------------------------

configurable string openAiApiKey = ?;
configurable int agentPort = 9091;
configurable string isServerCertPath = ?;
configurable string marketplaceApiBaseUrl = ?;
configurable string inventoryReconcilePath = "/api/agent/inventory/reconcile";

configurable string agentAuthBaseUrl = ?;
configurable string agentClientId = ?;
configurable string agentRedirectUri = ?;
configurable string agentResource = ?;
configurable string agentScopes = ?;

configurable string agentId = ?;
configurable string agentSecret = ?;

// ---------------------------------
// Records
// ---------------------------------

type Authenticator record {|
    string authenticatorId;
    string authenticator?;
    string idp?;
    string[] requiredParams?;
    json metadata?;
    json...;
|};

type NextStep record {|
    string stepType?;
    Authenticator[] authenticators?;
    boolean acceptErrorParams?;
    json messages?;
    json...;
|};

type AuthorizeResponse record {|
    string flowId;
    string flowStatus?;
    string flowType?;
    NextStep nextStep?;
    json links?;
    json...;
|};

type AuthData record {|
    string code?;
    json...;
|};

type AuthnResponse record {|
    string code?;
    AuthData authData?;
    string state?;
    string session_state?;
    string flowId?;
    string flowStatus?;
    string flowType?;
    NextStep nextStep?;
    json links?;
    json...;
|};

type TokenResponse record {|
    string access_token;
    string token_type?;
    int expires_in?;
    string scope?;
    json...;
|};

type AgentInfo record {|
    string sub?;
    string aut?;
    string iss?;
    json aud?;
    string[] roles?;
    string[] scopes?;
|};

type EnforcementInfo record {|
    string requiredAut?;
    string[] requiredRoles?;
    string[] requiredScopes?;
|};

type AuditInfo record {|
    int iat?;
    int exp?;
|};

type ReconcileApiResponse record {|
    boolean ok;
    string 'type;
    string message;
    AgentInfo agent?;
    string[] actions?;
    EnforcementInfo enforcement?;
    AuditInfo audit?;
|};

type DirectRunRequest record {|
    string action?;
|};

type DirectRunResponse record {|
    boolean ok;
    string message;
|};

// ---------------------------------
// Model + Agent
// ---------------------------------

final ai:ModelProvider model = check new openai:ModelProvider(
    openAiApiKey,
    modelType = openai:GPT_4O_MINI
);

final ai:SystemPrompt systemPrompt = {
    role: "Marketplace Inventory Operations Agent",
    instructions: string `
You are an enterprise inventory operations assistant for the MarketSphere demo.

You are allowed to help with one privileged action only: inventory reconciliation.

When the user asks to reconcile inventory, check stock anomalies, or run the inventory job,
use the runInventoryReconcile tool.

Do not claim that privileged work succeeded unless the tool succeeds.
After the tool returns, summarize the result in concise business language for a live demo.
`
};

final ai:Agent inventoryAgent = check new (
    systemPrompt = systemPrompt,
    model = model,
    tools = [runInventoryReconcile],
    memory = (),
    verbose = true
);

// ---------------------------------
// Tool
// ---------------------------------

# Runs the privileged marketplace inventory reconciliation job by
# authenticating as a WSO2 AI agent and then calling the protected inventory endpoint.
# + return - Human-readable summary of the result.
@ai:AgentTool
isolated function runInventoryReconcile() returns string|error {
    string accessToken = check getAutonomousAgentAccessToken();

    http:Client apiClient = check new (marketplaceApiBaseUrl, {
        timeout: 30
    });

    http:Request apiRequest = new;
    apiRequest.setHeader("Accept", "application/json");
    apiRequest.setHeader("Authorization", "Bearer " + accessToken);

    ReconcileApiResponse apiResponse = check apiClient->post(inventoryReconcilePath, apiRequest);

    string actionsText = joinStrings(apiResponse.actions ?: []);
    string rolesText = joinStrings(apiResponse.agent?.roles ?: []);
    string scopesText = joinStrings(apiResponse.agent?.scopes ?: []);

    return string `
Inventory reconciliation completed successfully.

Message: ${apiResponse.message}
Agent subject: ${apiResponse.agent?.sub ?: "unknown"}
Agent token marker (aut): ${apiResponse.agent?.aut ?: "unknown"}
Agent roles: ${rolesText}
Agent scopes: ${scopesText}
Actions taken: ${actionsText}
`;
}

// ---------------------------------
// HTTP service
// ---------------------------------

listener http:Listener agentListener = new (agentPort);

service / on agentListener {

    // Conversational endpoint - keep for demos, but do not use it for the
    // deterministic privileged action in the SPA.
    resource function post chat(@http:Payload ai:ChatReqMessage request)
            returns ai:ChatRespMessage|error {
        string reply = check inventoryAgent.run(request.message, sessionId = request.sessionId);
        return { message: reply };
    }

    // Deterministic endpoint - use this for the privileged inventory action.
    resource function post run(@http:Payload DirectRunRequest request)
            returns DirectRunResponse|error {
        string action = request.action ?: "inventory_reconcile";

        if action != "inventory_reconcile" {
            return {
                ok: false,
                message: "Unsupported action."
            };
        }

        string result = check runInventoryReconcile();
        return {
            ok: true,
            message: result
        };
    }
}

// ---------------------------------
// WSO2 autonomous agent authentication
// ---------------------------------

isolated function getAutonomousAgentAccessToken() returns string|error {
    lock {
        int attempts = 0;
        error? lastError = ();

        while attempts < 3 {
            attempts += 1;

            string|error result = getAutonomousAgentAccessTokenOnce();
            if result is string {
                return result;
            }

            lastError = result;

            if !isRetryablePkceError(result) {
                return result;
            }

            // Small backoff before starting a completely fresh OAuth flow.
            runtime:sleep(0.35);
        }

        if lastError is error {
            return lastError;
        }

        return error("Unknown PKCE retry failure");
    }
}

isolated function getAutonomousAgentAccessTokenOnce() returns string|error {
    string codeVerifier = generateCodeVerifier();
    string codeChallenge = generateCodeChallenge(codeVerifier);

    http:Client isClient = check new (agentAuthBaseUrl, {
        timeout: 30,
        secureSocket: {
            cert: isServerCertPath,
            verifyHostName: false
        }
    });

    string authorizeBody =
        "client_id=" + urlEncode(agentClientId) +
        "&response_type=code" +
        "&redirect_uri=" + urlEncode(agentRedirectUri) +
        "&scope=" + urlEncode(agentScopes) +
        "&response_mode=direct" +
        "&resource=" + urlEncode(agentResource) +
        "&code_challenge=" + urlEncode(codeChallenge) +
        "&code_challenge_method=S256";

    http:Request authorizeRequest = new;
    authorizeRequest.setHeader("Accept", "application/json");
    authorizeRequest.setHeader("Content-Type", "application/x-www-form-urlencoded");
    authorizeRequest.setTextPayload(authorizeBody);

    AuthorizeResponse authorizeResponse = check isClient->post("/oauth2/authorize", authorizeRequest);

    NextStep authorizeNextStep = check authorizeResponse.nextStep.ensureType();
    Authenticator[] authenticators = authorizeNextStep.authenticators ?: [];

    if authenticators.length() == 0 {
        return error(string `authorize response did not include authenticators. flowStatus=${authorizeResponse.flowStatus ?: "unknown"}`);
    }

    string authenticatorId = authenticators[0].authenticatorId;

    http:Request authnRequest = new;
    authnRequest.setHeader("Accept", "application/json");
    authnRequest.setJsonPayload({
        flowId: authorizeResponse.flowId,
        selectedAuthenticator: {
            authenticatorId: authenticatorId,
            params: {
                username: agentId,
                password: agentSecret
            }
        }
    });

    AuthnResponse authnResponse = check isClient->post("/oauth2/authn", authnRequest);

    // Allow the upstream auth flow state to settle before exchanging the code.
    runtime:sleep(0.20);

    string? authCodeMaybe = ();

    if authnResponse.authData is AuthData {
        authCodeMaybe = (<AuthData>authnResponse.authData).code;
    }

    if authCodeMaybe is () {
        if authnResponse.code is string {
            authCodeMaybe = authnResponse.code;
        }
    }

    if authCodeMaybe is string {
        string authCode = authCodeMaybe;

        if authCode.length() > 0 {
            string tokenBody =
                "grant_type=authorization_code" +
                "&client_id=" + urlEncode(agentClientId) +
                "&code=" + urlEncode(authCode) +
                "&code_verifier=" + urlEncode(codeVerifier) +
                "&redirect_uri=" + urlEncode(agentRedirectUri) +
                "&resource=" + urlEncode(agentResource);

            http:Request tokenRequest = new;
            tokenRequest.setHeader("Accept", "application/json");
            tokenRequest.setHeader("Content-Type", "application/x-www-form-urlencoded");
            tokenRequest.setTextPayload(tokenBody);

            TokenResponse tokenResponse = check isClient->post("/oauth2/token", tokenRequest);
            return tokenResponse.access_token;
        }
    }

    return error(string `Authentication did not complete. flowStatus=${authnResponse.flowStatus ?: "unknown"}, flowType=${authnResponse.flowType ?: "unknown"}, payload=${authnResponse.toJsonString()}`);
}

// ---------------------------------
// Helpers
// ---------------------------------

isolated function isRetryablePkceError(error e) returns boolean {
    var detail = e.detail();

    var bodyValue = detail["body"];
    if bodyValue is map<value:Cloneable> {
        var errorValue = bodyValue["error"];
        var descriptionValue = bodyValue["error_description"];

        if errorValue is string && descriptionValue is string {
            return errorValue == "invalid_grant" &&
                descriptionValue.indexOf("PKCE validation failed") != -1;
        }
    }

    string msg = e.toString();
    boolean hasInvalidGrant = msg.indexOf("invalid_grant") != -1;
    boolean hasPkce = msg.indexOf("PKCE validation failed") != -1;

    return hasInvalidGrant && hasPkce;
}

isolated function generateCodeVerifier() returns string {
    string verifier = "";
    while verifier.length() < 64 {
        verifier += regexp:replace(re`-`, uuid:createRandomUuid(), "");
    }
    return verifier.substring(0, 64);
}

isolated function generateCodeChallenge(string verifier) returns string {
    byte[] digest = crypto:hashSha256(verifier.toBytes());
    return base64UrlEncode(digest);
}

isolated function base64UrlEncode(byte[] value) returns string {
    string encoded = value.toBase64();
    encoded = regexp:replace(re`\+`, encoded, "-");
    encoded = regexp:replace(re`/`, encoded, "_");
    encoded = regexp:replace(re`=+$`, encoded, "");
    return encoded;
}

isolated function joinStrings(string[] values) returns string {
    if values.length() == 0 {
        return "none";
    }

    string result = "";
    foreach int i in 0 ..< values.length() {
        if i > 0 {
            result += ", ";
        }
        result += values[i];
    }
    return result;
}

isolated function urlEncode(string value) returns string {
    string s = value;
    s = regexp:replace(re`%`, s, "%25");
    s = regexp:replace(re` `, s, "%20");
    s = regexp:replace(re`:`, s, "%3A");
    s = regexp:replace(re`/`, s, "%2F");
    s = regexp:replace(re`\?`, s, "%3F");
    s = regexp:replace(re`&`, s, "%26");
    s = regexp:replace(re`=`, s, "%3D");
    s = regexp:replace(re`\+`, s, "%2B");
    return s;
}