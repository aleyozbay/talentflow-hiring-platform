import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/buttons/Button";
import Image from "next/image";
import { ICON_EXIT } from "@/constants/ImageLocations";

export default function LogoutButton({ collapsed }: { collapsed: boolean }) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("kvkkAccepted");
    router.push("/login");
  };

  return (
    <div className={`absolute bottom-4 left-0 right-0 px-3 ${collapsed ? "w-20" : "w-64"}`}>
      <div className="flex justify-start">
        <Button
          onClick={handleLogout}
          icon={
            <div className="w-6 h-6 flex items-center justify-center">
              <Image src={ICON_EXIT} alt="Çıkış" width={24} height={24} className="object-contain" />
            </div>
          }
          fullWidth={!collapsed}
          className={`flex items-center gap-2 text-sm font-medium rounded-xl text-[#B91C1C] bg-transparent hover:bg-gray-100 transition-all ${
            collapsed ? "w-[52px] h-[52px] p-0 justify-center" : "w-full h-[52px] pl-4 justify-start"
          }`}
        >
          {!collapsed && <span className="text-[#B91C1C]">Çıkış Yap</span>}
        </Button>
      </div>
    </div>
  );
}
