// fe/src/utils/urlBuilder.ts
type QueryParams = Record<string, string | number | null | undefined>;

export class URLBuilder {
  private baseUrl: string;
  private params: QueryParams = {};

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  addParam(key: string, value: string | number | null | undefined): this {
    if (value !== null && value !== undefined && value !== "") {
      this.params[key] = value;
    }
    return this;
  }

  addParams(params: QueryParams): this {
    Object.entries(params).forEach(([key, value]) => {
      this.addParam(key, value);
    });
    return this;
  }

  build(): string {
    const queryString = new URLSearchParams(
      Object.entries(this.params).reduce(
        (acc, [key, value]) => ({
          ...acc,
          [key]: String(value),
        }),
        {} as Record<string, string>
      )
    ).toString();

    return queryString ? `${this.baseUrl}?${queryString}` : this.baseUrl;
  }
}

const generateUniqueToken = (): string => {
  const g: any = typeof globalThis !== "undefined" ? (globalThis as any) : {};
  const hasUUID = g.crypto && typeof g.crypto.randomUUID === "function";
  return hasUUID
    ? g.crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

/**
 * Toplantı join URL'sini oluşturur
 * @param meetingId - Toplantı ID'si
 * @param candidateId - (Opsiyonel) Aday ID'si
 * @param token - (Opsiyonel) Harici benzersiz token. Verilmezse otomatik oluşturulur.
 * @returns Format: `/admin/meetings/{id}/join?candidateId={id}&token={token}` veya `/admin/meetings/{id}/join?token={token}`
 */
export const buildMeetingJoinUrl = (
  meetingId: number,
  candidateId?: number | null,
  token?: string
): string => {
  const finalToken = token || generateUniqueToken();
  return new URLBuilder(`/admin/meetings/${meetingId}/join`)
    .addParam("candidateId", candidateId)
    .addParam("token", finalToken)
    .build();
};

/**
 * Meeting edit URL'sini oluşturur
 * @param meetingId - Toplantı ID'si
 * @returns Format: `/admin/meetings/{id}/edit`
 */
export const buildMeetingEditUrl = (meetingId: number): string => {
  return `/admin/meetings/${meetingId}/edit`;
};

/**
 * Meeting list URL'sini oluşturur
 * @param candidateId - (Opsiyonel) Aday ID'si ile filtreleme
 * @returns Format: `/admin/meetings` veya `/admin/meetings?candidateId={id}`
 */
export const buildMeetingListUrl = (candidateId?: number): string => {
  return new URLBuilder("/admin/meetings")
    .addParam("candidateId", candidateId)
    .build();
};

/**
 * Meeting new URL'sini oluşturur
 * @returns Format: `/admin/meetings/new`
 */
export const buildMeetingNewUrl = (): string => {
  return "/admin/meetings/new";
};
