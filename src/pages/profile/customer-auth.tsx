import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "@/api";
import { linkZaloIdentityToCustomer } from "@/utils/zaloIdentity";
import { nativeStorage } from "zmp-sdk/apis";

const CUSTOMER_TOKEN_KEY = "nkbike_customer_token";
const CUSTOMER_INFO_KEY = "nkbike_customer_info";

type Customer = {
  _id: string;
  name?: string;
  username?: string;
  phone?: string;
  status?: string;
};

export default function CustomerAuth() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [linkState, setLinkState] = useState<"idle" | "linked" | "failed">("idle");

  useEffect(() => {
    try {
      const savedCustomer = nativeStorage.getItem(CUSTOMER_INFO_KEY);
      const savedToken = nativeStorage.getItem(CUSTOMER_TOKEN_KEY);
      if (savedCustomer && savedToken) {
        setCustomer(JSON.parse(savedCustomer));
      }
    } catch (error) {
      console.warn("Không thể đọc phiên khách hàng:", error);
    }
  }, []);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setMessage("Vui lòng nhập tên đăng nhập và mật khẩu.");
      return;
    }

    setLoading(true);
    setMessage("");
    setLinkState("idle");

    try {
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result?.success || !result?.token || !result?.customer) {
        throw new Error(result?.message || "Đăng nhập không thành công.");
      }

      nativeStorage.setItem(CUSTOMER_TOKEN_KEY, result.token);
      nativeStorage.setItem(CUSTOMER_INFO_KEY, JSON.stringify(result.customer));
      setCustomer(result.customer);
      setPassword("");
      setMessage("Đăng nhập thành công.");

      try {
        await linkZaloIdentityToCustomer(result.token);
        setLinkState("linked");
      } catch (linkError) {
        console.warn("Zalo identity linking:", linkError);
        setLinkState("failed");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  const handleRelink = async () => {
    const token = nativeStorage.getItem(CUSTOMER_TOKEN_KEY);
    if (!token) {
      setCustomer(null);
      setMessage("Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      await linkZaloIdentityToCustomer(token);
      setLinkState("linked");
      setMessage("Đã liên kết tài khoản Zalo.");
    } catch (error) {
      setLinkState("failed");
      setMessage(error instanceof Error ? error.message : "Không thể liên kết Zalo.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    nativeStorage.removeItem(CUSTOMER_TOKEN_KEY);
    nativeStorage.removeItem(CUSTOMER_INFO_KEY);
    setCustomer(null);
    setLinkState("idle");
    setMessage("Đã đăng xuất tài khoản Nhật Khang Bike.");
  };

  if (customer) {
    return (
      <section className="rounded-xl border border-black/10 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-subtitle">Tài khoản Nhật Khang Bike</div>
            <div className="font-semibold truncate">{customer.name || customer.username}</div>
            <div className="text-xs text-subtitle">{customer.phone || customer.username}</div>
          </div>
          <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs text-green-700">Đã đăng nhập</span>
        </div>
        <div className="rounded-lg bg-background p-3 text-sm">
          {linkState === "linked" ? (
            <span className="text-green-700">✓ Đã liên kết định danh Zalo với tài khoản khách hàng.</span>
          ) : (
            <span className="text-subtitle">Tài khoản chưa xác nhận liên kết Zalo hoặc cần liên kết lại.</span>
          )}
        </div>
        {linkState !== "linked" && (
          <button type="button" onClick={handleRelink} disabled={loading} className="w-full rounded-lg border border-primary px-4 py-3 text-sm font-medium text-primary disabled:opacity-50">
            {loading ? "Đang liên kết..." : "Liên kết tài khoản Zalo"}
          </button>
        )}
        {message && <p className="text-xs text-subtitle">{message}</p>}
        <button type="button" onClick={handleLogout} className="w-full rounded-lg bg-background px-4 py-3 text-sm font-medium">
          Đăng xuất
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-black/10 bg-white p-4 space-y-3">
      <div>
        <h2 className="font-semibold text-base">Đăng nhập Nhật Khang Bike</h2>
        <p className="mt-1 text-xs text-subtitle">Đăng nhập để xem đơn hàng và liên kết tài khoản Zalo với hồ sơ khách hàng.</p>
      </div>
      <form onSubmit={handleLogin} className="space-y-3">
        <label className="block space-y-1">
          <span className="text-sm font-medium">Tên đăng nhập</span>
          <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" className="w-full rounded-lg border border-black/15 bg-white px-3 py-3 text-sm outline-none focus:border-primary" placeholder="Nhập username" />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Mật khẩu</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" className="w-full rounded-lg border border-black/15 bg-white px-3 py-3 text-sm outline-none focus:border-primary" placeholder="Nhập mật khẩu" />
        </label>
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>
      {message && <p className="text-sm text-subtitle">{message}</p>}
      <p className="text-[11px] leading-5 text-subtitle">Thông tin đăng nhập được gửi qua kết nối HTTPS đến máy chủ Nhật Khang Bike. Mật khẩu không được lưu trên thiết bị.</p>
    </section>
  );
}
