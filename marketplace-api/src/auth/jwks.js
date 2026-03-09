import { createRemoteJWKSet } from "jose";
import { config } from "../config.js";

export const JWKS = createRemoteJWKSet(new URL(config.isJwksUri));