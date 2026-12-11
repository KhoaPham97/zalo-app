import ProfileActions from "./actions";
import FollowOA from "./follow-oa";
import UserInfo from "./user-info";
import CustomerAuth from "./customer-auth";
import { useCustomerSupport } from "@/hooks";
import { getConfig } from "@/utils/template";

export default function ProfilePage() {
  const openSupportChat = useCustomerSupport();
  const shopName = getConfig((config) => config.template.shopName);
  const shopAddress = getConfig((config) => config.template.shopAddress);

  return (
    <div className="min-h-full bg-background p-4 space-y-2.5">
      <UserInfo />
      <CustomerAuth />
      <ProfileActions />
      <section className="rounded-xl border border-black/10 bg-white p-4 space-y-3">
        <div>
          <h2 className="font-semibold text-base">{shopName}</h2>
          <p className="mt-1 text-sm text-subtitle">Phụ tùng và phụ kiện xe đạp, xe điện, xe ba gác.</p>
        </div>
        <div className="text-sm">
          <div className="font-medium">Địa chỉ cửa hàng</div>
          <p className="mt-1 text-subtitle">{shopAddress}</p>
        </div>
        <button type="button" onClick={openSupportChat} className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white">
          Chat với Nhật Khang Bike trên Zalo
        </button>
      </section>
      <FollowOA />
    </div>
  );
}
