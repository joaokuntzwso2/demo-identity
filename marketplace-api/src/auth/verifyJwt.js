import { jwtVerify } from "jose";
import { JWKS } from "./jwks.js";
import { config } from "../config.js";

export async function verifyAccessTokenJwt(token) {
  return await jwtVerify(token, JWKS, {
    issuer: config.isIssuer,
    audience: config.isAudience
  });
}