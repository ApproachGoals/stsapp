export interface TokenData {
    token: string;
    username: string;
    expiresAt: number; // 过期时间戳
    issuedAt: number;
}
