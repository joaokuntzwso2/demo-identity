# MarketSphere IAM + Agentic Identity Demo

An end-to-end demo that combines traditional IAM with WSO2 Identity Server 7.2 agentic identity capabilities:

- User sign-in with **OIDC Authorization Code + PKCE**
- JWT-protected APIs with audience, role, and scope validation
- Human admin RBAC
- An autonomous AI agent hosted in **WSO2 Integrator BI / Ballerina**
- Agent authentication with **WSO2 Identity Server**
- Agent authorization through **roles** and **API scopes**

This project is designed to be reused for demos, workshops, and proof-of-concepts.

---

## What this demo proves

This project demonstrates two identity models in the same system:

### Human identity

A React SPA signs users in through WSO2 Identity Server and receives an access token. That token is then used to call protected APIs such as `/api/me` and `/api/admin`.

### Agent identity

A Ballerina agent authenticates to WSO2 Identity Server as a registered AI agent, receives its own token, and calls a protected API endpoint. The API only accepts that call if the token is valid and contains the required audience, role, and scopes.

This aligns with WSO2 Identity Server’s documented AI-agent model: agents are managed identities with credentials, authentication support, role-based controls, API authorization, and optional attribute-based controls.

---

## Architecture

```text
Browser SPA
   │
   │  OIDC login
   ▼
WSO2 Identity Server 7.2
   │
   │  User access token
   ▼
Marketplace API (Express)
   │
   │  Admin triggers agent
   ▼
BI Agent (Ballerina)
   │
   │  Autonomous agent auth
   ▼
WSO2 Identity Server 7.2
   │
   │  Agent access token
   ▼
Marketplace API /api/agent/inventory/reconcile
````

---

## Repository structure

```text
.
├── docker-compose.yml
├── .env
├── marketplace-api/
├── marketplace-demo/
└── marketsphere-inventory-agent-bi/
```

### Main components

* `marketplace-demo/`
  React SPA for login, profile, API testing, admin access, and the dedicated agent demo page

* `marketplace-api/`
  Express API that validates JWTs from WSO2 IS and enforces RBAC and scope checks

* `marketsphere-inventory-agent-bi/`
  BI / Ballerina autonomous inventory agent

* `docker-compose.yml`
  Runs WSO2 IS, SPA, API, and BI agent together

---

## Demo flow

### Human user flow

1. User opens the SPA
2. User signs in with WSO2 IS
3. SPA receives an access token
4. SPA calls:

   * `/api/me`
   * `/api/admin`

### Autonomous agent flow

1. Admin opens the **Agent** page
2. SPA calls `POST /api/admin/agent-run`
3. API forwards the request to the BI agent
4. BI agent authenticates to WSO2 IS as an AI agent
5. WSO2 IS issues an access token for the agent
6. BI agent calls `/api/agent/inventory/reconcile`
7. API validates:

   * signature
   * issuer
   * audience
   * agent role
   * agent scopes
8. Result is returned to the SPA

WSO2 documents autonomous AI-agent authentication separately from user-driven flows, and the secure-agentic tutorial uses the same building blocks: registered agents, an application that allows AI agents, API authorization, roles, and token-based enforcement. ([WSO2 Identity Server][1])

---

## Prerequisites

* Docker
* Docker Compose
* OpenAI API key
* A machine capable of running the full stack locally
* Ports available:

  * `9443` for WSO2 IS
  * `9000` for the API
  * `5173` for the SPA
  * `9091` for the BI agent

---

## Environment variables

Create a `.env` file beside `docker-compose.yml`:

```env
VITE_IS_CLIENT_ID=<SPA_APPLICATION_CLIENT_ID>
IS_AUDIENCES=<SPA_APPLICATION_CLIENT_ID>,<AGENT_APPLICATION_CLIENT_ID>,https://marketsphere-api
```

### Why multiple audiences are needed

This demo accepts both user tokens and agent tokens.

Typical examples:

* SPA user token audience = SPA application client ID
* Agent token audience = agent application client ID and/or API resource identifier

The API is therefore configured to accept a comma-separated set of allowed audiences.

---

## Running the stack

```bash
docker compose up --build -d
```

Check status:

```bash
docker compose ps
```

Follow logs:

```bash
docker compose logs -f is
docker compose logs -f api
docker compose logs -f agent
docker compose logs -f spa
```

---

## WSO2 Identity Server setup

Open the WSO2 Console:

```text
https://localhost:9443/console
```

Log in as an administrator.

The following setup follows WSO2’s documented pattern for secure agentic systems: create API resources and scopes, create roles, create an application that allows AI agents, authorize the application for API scopes, register the agent, and assign roles to the agent. ([WSO2 Identity Server][2])

---

## 1. Create the SPA application

Go to:

* **Applications**
* **New Application**
* Choose **Standard-Based Application**

Use a name such as:

```text
marketsphere-spa
```

### Protocol settings

In the **Protocol** tab:

* Enable **Code** in **Allowed Grant Types**
* Set callback URL:

```text
http://localhost:5173/callback
```

* Set sign-out URL if needed:

```text
http://localhost:5173/
```

Copy the **Client ID** from this application.

Use that value in:

* `.env` as `VITE_IS_CLIENT_ID`
* `.env` as part of `IS_AUDIENCES`

---

## 2. Create the API Resource

Go to:

* **API Resources**
* **New API Resource**

Use:

* **Name**: `MarketSphere API`
* **Identifier**: `https://marketsphere-api`

### Add scopes

Create these scopes:

```text
agent_inventory_read
agent_inventory_write
```

WSO2’s API authorization model is built around API resources plus scopes, and the role-management docs note that organization roles can be granted permissions against organization API resources. ([WSO2 Identity Server][3])

---

## 3. Create the role for the agent

Go to:

* **User Management**
* **Roles**
* **New Role**

Use:

* **Role Name**: `inventory-agent`
* **Audience**: `Organization`

### Assign permissions to the role

Grant this role permissions for the `MarketSphere API` scopes:

* `agent_inventory_read`
* `agent_inventory_write`

WSO2 documents that organization-audience roles can consume permissions from organization API resources, and that the role audience cannot be changed later. ([WSO2 Identity Server][4])

---

## 4. Register the AI agent

Go to:

* **Agents**
* **+ New Agent**

Use:

* **Name**: `inventory-agent`
* **Description**: `Autonomous inventory reconciliation agent for the MarketSphere demo`

After creating the agent, open it and go to the **Credentials** tab.

Copy:

* **Agent ID**
* **Agent Secret**

Put them into:

```text
marketsphere-inventory-agent-bi/Config.toml
```

Example:

```toml
agentId = "<AGENT_ID>"
agentSecret = "<AGENT_SECRET>"
```

WSO2 documents agent registration and credential issuance as part of the AI-agent lifecycle, and documents Agent ID plus Agent Secret as supported credentials for agent authentication. ([WSO2 Identity Server][5])

---

## 5. Assign the role to the agent

Go to:

* **Roles**
* Open `inventory-agent`
* Open the **Agents** tab
* Click **Assign Agent**
* Select the `inventory-agent`
* Save

This is the role-assignment model WSO2 documents for controlling agent permissions. ([WSO2 Identity Server][6])

---

## 6. Create the application for agent sign-in

Go to:

* **Applications**
* **New Application**
* Choose **Standard-Based Application**

Suggested name:

```text
agent-app
```

### General requirement

Enable:

* **Allow AI agents to sign into this application**

This is required for the autonomous AI-agent flow described by WSO2. ([WSO2 Identity Server][2])

### Protocol tab

In the **Protocol** tab:

* Enable **Code** in **Allowed Grant Types**
* Set callback URL:

```text
http://localhost:9091/agent/callback
```

* Enable **Public client**
* Set **Access Token Type** to **JWT**

Copy the **Client ID** from this application.

You will use it in:

```toml
agentClientId = "<AGENT_APPLICATION_CLIENT_ID>"
```

### API Authorization tab

Open **API Authorization** and authorize:

* `MarketSphere API`

Select scopes:

* `agent_inventory_read`
* `agent_inventory_write`

### Roles tab

Open **Roles** and set:

* **Role Audience** = `Organization`

This is important. WSO2 documents that when Role Audience is set to `Organization`, the application can consume organization-level roles. That is exactly what this demo needs for the `inventory-agent` role. ([WSO2 Identity Server][3])

---

## 7. Configure the BI agent

Edit:

```text
marketsphere-inventory-agent-bi/Config.toml
```

Use values like:

```toml
openAiApiKey = "<OPENAI_API_KEY>"

agentPort = 9091

marketplaceApiBaseUrl = "http://api:9000"
inventoryReconcilePath = "/api/agent/inventory/reconcile"

agentAuthBaseUrl = "https://is:9443/t/carbon.super"
agentClientId = "<AGENT_APPLICATION_CLIENT_ID>"
agentRedirectUri = "http://localhost:9091/agent/callback"
agentResource = "https://marketsphere-api"
agentScopes = "agent_inventory_read agent_inventory_write"

agentId = "<AGENT_ID>"
agentSecret = "<AGENT_SECRET>"

isServerCertPath = "/app/certs/is.crt"
```

### Notes

* `carbon.super` is the default root organization handle in a standard local setup
* `agentResource` must exactly match the API Resource identifier
* `agentScopes` must exactly match the API Resource scopes

WSO2’s agent-authentication guide documents autonomous agent authentication as an OAuth-based flow, and the secure-agentic tutorial uses the same application and resource setup model. ([WSO2 Identity Server][1])

---

## 8. Configure the API

The Express API validates JWTs and must accept all expected audiences.

Set `.env` like this:

```env
VITE_IS_CLIENT_ID=<SPA_APPLICATION_CLIENT_ID>
IS_AUDIENCES=<SPA_APPLICATION_CLIENT_ID>,<AGENT_APPLICATION_CLIENT_ID>,https://marketsphere-api
```

This lets the API accept:

* SPA user tokens
* agent tokens

---

## 9. Start the system

```bash
docker compose up --build -d
```

---

## 10. Testing

### 10.1 Test WSO2 IS

Open:

```text
https://localhost:9443
```

### 10.2 Test SPA login

Open:

```text
http://localhost:5173
```

Sign in and verify:

* Dashboard works
* Profile page shows the decoded user token
* API Playground can call `/api/me`
* Admin page can call `/api/admin`

### 10.3 Test the BI agent directly

```bash
curl -X POST http://localhost:9091/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "demo-1",
    "message": "Reconcile inventory now and summarize what happened."
  }'
```

Expected result:

* the agent authenticates to WSO2 IS
* gets an agent token
* calls `/api/agent/inventory/reconcile`
* returns a success summary

### 10.4 Test through the SPA

* Sign in as an admin
* Open the **Agent** page
* Click **Run inventory agent**

Expected result:

* request/response shown in the UI
* BI agent run succeeds
* protected API response confirms token-based authorization

---

## 11. Demonstrating authorization controls live

This demo becomes much stronger if you intentionally break permissions and show the result.

### Remove the agent role

In WSO2 IS:

* remove the `inventory-agent` role assignment from the agent
* run the agent again

Expected result:

* token is still valid
* API returns `403`
* error shows missing role

### Remove the API scopes

In WSO2 IS:

* open `agent-app`
* go to **API Authorization**
* remove one or both scopes
* run the agent again

Expected result:

* token is still valid
* API returns `403`
* error shows missing scopes

### Restore permissions

Add the role and scopes back and run again.

Expected result:

* success

This is a powerful demonstration of the distinction between authentication and authorization, and it matches WSO2’s documented role-based and API-authorization controls for agents. ([WSO2 Identity Server][6])

---

## 12. Troubleshooting

### `unexpected "aud" claim value`

The token is valid, but the API does not accept its audience.

Fix:

* inspect the token’s `aud`
* add it to `IS_AUDIENCES`

### `rolesInToken: []`

The token is valid, but no role claim is present.

Check:

* the role is assigned to the agent
* `agent-app` has **Role Audience = Organization**
* the token is JWT
* role claim emission is configured as needed by your tenant/app

### `scopesInToken: []`

The application is not authorized for the API scopes.

Check:

* **Applications → agent-app → API Authorization**
* the API resource exists
* the scope names match exactly

### `SSLHandshakeException`

The BI agent does not trust WSO2 IS’s certificate.

Fix:

* export the WSO2 IS certificate
* mount it into the BI agent container
* configure the HTTP client to trust it

### `invalid_grant` / `PKCE validation failed`

The PKCE flow can occasionally get out of sync.

Current mitigations in code:

* deterministic `/run` endpoint for privileged execution
* serialized token acquisition flow
* bounded retry with backoff
* small delay before token exchange

If needed:

* retry the action once
* restart the BI agent
* avoid testing while simultaneously changing WSO2 application or role settings

### Changes in WSO2 IS not reflected immediately

After changing:

* role assignments
* API Authorization
* application settings

restart the BI agent:

```bash
docker compose restart agent
```

That forces a clean authentication flow.

---

## 13. Reusing this project

To adapt this project for another use case:

1. Rename the API Resource
2. Define your own scopes
3. Create a role aligned to the business action
4. Assign that role to the agent
5. Authorize the agent-facing application for those scopes
6. Update the Ballerina tool logic
7. Keep the same overall pattern:

   * registered AI agent
   * agent credentials
   * application that allows AI agents
   * API Authorization
   * organization role consumption
   * token-based enforcement in the protected API

---

## 14. Security notes

This project includes local-development shortcuts:

* self-signed local TLS
* mounted server certificate trust in the BI agent
* relaxed hostname verification for local testing

For production use:

* use proper CA-signed certificates
* keep hostname verification enabled
* back WSO2 IS with persistent external storage
* review token claims, role mapping, and scope design carefully
* consider WSO2’s attribute-based controls for agents when you need dynamic authorization decisions. ([WSO2 Identity Server][6])

---

## 15. Suggested demo talk track

A simple talk track that works well:

1. “A user signs in through OIDC.”
2. “The API validates the user’s JWT and enforces admin RBAC.”
3. “Now an autonomous AI agent acts.”
4. “The agent authenticates to WSO2 Identity Server as its own digital identity.”
5. “WSO2 issues a token for the agent.”
6. “The API accepts or denies the call based on role and scopes.”
7. “This is governed non-human identity, not just a backend secret.”

---

## 16. References

Official WSO2 documentation used for this implementation:

* Identity for AI Agents ([WSO2 Identity Server][7])
* Agent Authentication ([WSO2 Identity Server][1])
* Register and Manage Agents ([WSO2 Identity Server][5])
* Agent Credentials ([WSO2 Identity Server][8])
* Access Control for Agents ([WSO2 Identity Server][6])
* Secure Agentic AI Systems with WSO2 Identity Server ([WSO2 Identity Server][2])
* API Authorization with RBAC ([WSO2 Identity Server][3])
* Manage Roles ([WSO2 Identity Server][4])

---

## 17. Final outcome

When fully configured, this project demonstrates:

* user IAM
* admin RBAC
* autonomous AI agent identity
* governed agent authorization
* JWT-secured APIs
* audience, role, and scope enforcement

That combination is what makes this a strong reusable demo for WSO2 Identity Server 7.2.

[1]: https://is.docs.wso2.com/en/next/guides/agentic-ai/ai-agents/agent-authentication/ "Agent authentication"
[2]: https://is.docs.wso2.com/en/next/tutorials/secure-agentic-ai-systems/ "Secure Agentic AI Systems with WSO2 Identity Server"
[3]: https://is.docs.wso2.com/en/next/guides/authorization/api-authorization/api-authorization/ "API Authorization with Role Based Access Control (RBAC)"
[4]: https://is.docs.wso2.com/en/next/guides/users/manage-roles/ "Manage roles"
[5]: https://is.docs.wso2.com/en/next/guides/agentic-ai/ai-agents/register-and-manage-agents/ "Register and manage agents"
[6]: https://is.docs.wso2.com/en/next/guides/agentic-ai/ai-agents/access-control-for-agents/ "Access control for agents"
[7]: https://is.docs.wso2.com/en/next/guides/agentic-ai/ai-agents/ "Identity for AI agents"
[8]: https://is.docs.wso2.com/en/next/guides/agentic-ai/ai-agents/agent-credentials/ "Agent credentials"
