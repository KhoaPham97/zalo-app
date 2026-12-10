import ProfileActions from "./actions";
import FollowOA from "./follow-oa";
import UserInfo from "./user-info";
import CustomerAuth from "./customer-auth";

export default function ProfilePage() {
  return (
    <div className="min-h-full bg-background p-4 space-y-2.5">
      <UserInfo />
      <CustomerAuth />
      <ProfileActions />
      <FollowOA />
    </div>
  );
}
