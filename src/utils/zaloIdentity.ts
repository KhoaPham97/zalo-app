import { getAccessToken, getUserID } from "zmp-sdk";
import { API_ENDPOINTS } from "@/api";

/**
 * Link the current Zalo identity to the customer account that has just logged in.
 * The customer JWT is issued by POST /api/customers/login and must never be stored
 * in this helper or sent anywhere except the configured HTTPS backend.
 */
export async function linkZaloIdentityToCustomer(customerJwt: string) {
  if (!customerJwt || typeof customerJwt !== "string") {
    throw new Error("Thiếu phiên đăng nhập khách hàng");
  }

  const [{ accessToken }, sdkUserId] = await Promise.all([
    getAccessToken({}),
    getUserID({}),
  ]);

  if (!accessToken) {
    throw new Error("Zalo chưa cấp Access Token để xác minh tài khoản");
  }

  const response = await fetch(API_ENDPOINTS.ZALO_IDENTITY_LINK, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${customerJwt}`,
    },
    body: JSON.stringify({
      accessToken,
      userId: sdkUserId ? String(sdkUserId) : undefined,
    }),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Không thể liên kết tài khoản Zalo");
  }

  return result;
}
