import Modal from "@/components/modal/Modal";
import { KVKK_ACCEPT_API, USE_MOCK_KVKK } from "@/constants/ApiFields";
import React, { useState, useRef } from "react";

type KvkkModalProps = {
  open?: boolean;
  setOpen?: (open: boolean) => void;
  onAccept?: () => void;
  loginCredentials?: { username: string; password: string };
  onLoginRetry?: (username: string, password: string) => Promise<void>;
};

export function KvkkModal({ 
  open: controlledOpen, 
  setOpen: controlledSetOpen, 
  onAccept, 
  loginCredentials,
  onLoginRetry 
}: KvkkModalProps) {
  // Eğer open/setOpen verilmezse kendi state'ini kullan
  const [internalOpen, setInternalOpen] = useState(() => {
    if (typeof window !== "undefined") {
      return !localStorage.getItem("kvkkAccepted");
    }
    return false;
  });
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = controlledSetOpen !== undefined ? controlledSetOpen : setInternalOpen;

  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scrolledToEnd, setScrolledToEnd] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  const handleAccept = async () => {
    setLoading(true);
    if (USE_MOCK_KVKK) {
      localStorage.setItem("kvkkAccepted", "true");
      setOpen(false);
      setLoading(false);
      if (onAccept) onAccept();
      
      // Mock KVKK sonrası login retry
      if (loginCredentials && onLoginRetry) {
        try {
          await onLoginRetry(loginCredentials.username, loginCredentials.password);
        } catch (error) {
          console.error("Login retry failed:", error);
        }
      }
    } else {
      try {
        // KVKK onayı için API'ye istek gönder
        const kvkkResponse = await fetch(KVKK_ACCEPT_API, { 
          method: "POST", 
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify({
            username: loginCredentials?.username,
            password: loginCredentials?.password,
            accepted: true
          })
          // credentials: "include" kaldırıldı
        });
        
        if (kvkkResponse.ok) {
          localStorage.setItem("kvkkAccepted", "true");
          setOpen(false);
          if (onAccept) onAccept();
          
          // KVKK onayı sonrası login retry
          if (loginCredentials && onLoginRetry) {
            try {
              await onLoginRetry(loginCredentials.username, loginCredentials.password);
            } catch (error) {
              console.error("Login retry failed:", error);
            }
          }
        } else {
          throw new Error("KVKK onayı başarısız");
        }
      } catch (error) {
        console.error("KVKK onay hatası:", error);
        // Hata mesajı gösterilebilir
      } finally {
        setLoading(false);
      }
    }
  };

  const handleScroll = () => {
    const el = textRef.current;
    if (el) {
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      setScrolledToEnd(atBottom);
    }
  };

  if (!open) return null;
  return (
    <Modal open={open} onClose={() => {}} title="KVKK Onayı" hideClose className="backdrop-blur-sm">
      <div
        ref={textRef}
        className="max-h-96 overflow-y-auto text-sm border p-2 bg-gray-50"
        onScroll={handleScroll}
      >
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında, kişisel verileriniz şirketimiz tarafından işlenmektedir. Kişisel verilerinizin işlenme amaçları, aktarılacağı kişiler, toplanma yöntemleri ve haklarınız hakkında detaylı bilgiye aşağıdaki metinden ulaşabilirsiniz.<br/><br/>
          <b>1. Veri Sorumlusu:</b> Şirketimiz, KVKK kapsamında veri sorumlusu sıfatıyla hareket etmektedir.<br/>
          <b>2. Kişisel Verilerin İşlenme Amaçları:</b> Başvuru süreçlerinin yürütülmesi, iletişim faaliyetlerinin gerçekleştirilmesi, yasal yükümlülüklerin yerine getirilmesi.<br/>
          <b>3. Kişisel Verilerin Aktarılması:</b> Yasal zorunluluklar ve yetkili kamu kurumları ile sınırlı olmak üzere aktarılabilir.<br/>
          <b>4. Toplama Yöntemi ve Hukuki Sebep:</b> Başvuru formları, elektronik ortamlar ve benzeri yöntemlerle toplanmaktadır.<br/>
          <b>5. KVKK'nın 11. maddesi kapsamındaki haklarınız:</b> Kişisel verilerinizin işlenip işlenmediğini öğrenme, silinmesini veya düzeltilmesini talep etme gibi haklara sahipsiniz.<br/><br/>
          Detaylı bilgi için şirketimizin KVKK politikası ve aydınlatma metnine başvurabilirsiniz.<br/><br/>
          <b>Onay:</b> Yukarıdaki metni okudum, anladım ve kişisel verilerimin belirtilen kapsamda işlenmesine onay veriyorum.
        </p>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <input
          type="checkbox"
          id="kvkk"
          checked={checked}
          onChange={e => setChecked(e.target.checked)}
          disabled={!scrolledToEnd}
        />
        <label htmlFor="kvkk" className="text-sm">KVKK metnini okudum ve onaylıyorum.</label>
      </div>
      <button
        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        disabled={!checked || loading}
        onClick={handleAccept}
      >
        {loading ? "Onaylanıyor..." : "Onayla"}
      </button>
    </Modal>
  );
} 