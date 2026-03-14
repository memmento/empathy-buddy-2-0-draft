import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserPreferences {
    preferredLanguage: string;
    country: string;
    languages: Array<string>;
    nvcLevel: string;
    language: string;
    expressionDuration: bigint;
}
export type Timestamp = bigint;
export interface ArchivedResponseDTO {
    duration: Duration;
    expressionId: ExpressionId;
    audioData?: AudioDataDTO;
    timestamp: Timestamp;
    responseType: ResponseType;
}
export interface NotificationDTO {
    id: NotificationId;
    read: boolean;
    expressionId: ExpressionId;
    timestamp: Timestamp;
    responseType: ResponseType;
    responderId: UserId;
}
export type Duration = bigint;
export interface ResponseDTO {
    duration: Duration;
    audioBytes: Uint8Array;
    mimeType: string;
    author?: UserId;
    timestamp: Timestamp;
    responseType: ResponseType;
    responderId: UserId;
}
export type UserId = string;
export interface LanguageStat {
    count: bigint;
    language: string;
}
export type ExpressionId = string;
export interface ExpressionDTO {
    id: ExpressionId;
    expressionLanguage: string;
    status: RecordingStatus;
    created: Timestamp;
    duration: Duration;
    responseViewed: boolean;
    audioData: AudioDataDTO;
    response?: ResponseDTO;
    empathyTypes: Array<string>;
    empathyType: EmpathyType;
}
export type NotificationId = string;
export type RecordingStatus = {
    __kind__: "responded";
    responded: {
        responder: UserId;
        responseTime: Timestamp;
    };
} | {
    __kind__: "waitingForListener";
    waitingForListener: null;
} | {
    __kind__: "claimedByListener";
    claimedByListener: UserId;
} | {
    __kind__: "completedByListener";
    completedByListener: {
        completionTime: Timestamp;
        listener: UserId;
    };
};
export interface UserResult {
    isNewUser: boolean;
    userId: string;
}
export type QueueJobResult = {
    __kind__: "comeBackLater";
    comeBackLater: null;
} | {
    __kind__: "success";
    success: ExpressionDTO;
};
export interface CreateExpressionParams {
    expressionLanguage: string;
    duration: Duration;
    audioBytes: Uint8Array;
    audioMimeType: string;
    author: UserId;
    empathyTypes: Array<string>;
    empathyType: EmpathyType;
}
export interface UserProfile {
    name: string;
}
export interface AudioDataDTO {
    audioBytes: Uint8Array;
    mimeType: string;
}
export enum EmpathyType {
    needsGuessing = "needsGuessing",
    presence = "presence",
    reflection = "reflection"
}
export enum ResponseType {
    voice = "voice",
    presence = "presence"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimJob(_principalId: Principal, listenerId: UserId): Promise<QueueJobResult>;
    createExpression(_principalId: Principal, params: CreateExpressionParams): Promise<ExpressionId>;
    deleteMyAccount(): Promise<void>;
    getAllExpressions(_principalId: Principal): Promise<Array<ExpressionDTO>>;
    getArchivedResponses(_principalId: Principal, responderId: UserId): Promise<Array<ArchivedResponseDTO>>;
    getCallerUserProfile(_anonymousUserId: string): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getExpression(_principalId: Principal, expressionId: ExpressionId): Promise<ExpressionDTO>;
    getExpressionsByAuthor(_principalId: Principal, author: UserId): Promise<Array<ExpressionDTO>>;
    getLastExpressionTimestamp(): Promise<bigint | null>;
    getLatestExpressions(_principalId: Principal, limit: bigint): Promise<Array<ExpressionDTO>>;
    getOrCreateUser(): Promise<string>;
    getOrCreateUserV2(): Promise<UserResult>;
    getResponseDetails(_principalId: Principal, expressionId: ExpressionId): Promise<ResponseDTO | null>;
    getTotalExpressions(): Promise<bigint>;
    getTotalResponses(): Promise<bigint>;
    getTotalUsers(): Promise<bigint>;
    getUnreadCount(_principalId: Principal, userId: UserId): Promise<bigint>;
    getUserCountsByCountry(): Promise<Array<[string, bigint]>>;
    getUserCountsByLanguage(): Promise<Array<LanguageStat>>;
    getUserPreferences(userId: string): Promise<UserPreferences>;
    getUserProfile(id: string): Promise<UserProfile | null>;
    getWaitingExpressions(_principalId: Principal): Promise<Array<ExpressionDTO>>;
    getWaitingExpressionsCount(): Promise<bigint>;
    isCallerAdmin(): Promise<boolean>;
    linkUser(anonymousUserId: string): Promise<void>;
    listNotifications(_principalId: Principal, userId: UserId): Promise<Array<NotificationDTO>>;
    lookupUserByPrincipal(): Promise<string | null>;
    markNotificationRead(_principalId: Principal, notificationId: NotificationId, userId: UserId): Promise<void>;
    markResponseViewed(_principalId: Principal, expressionId: ExpressionId, authorId: UserId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile, _anonymousUserId: string): Promise<void>;
    submitResponse(_principalId: Principal, expressionId: ExpressionId, responderId: UserId, responseType: ResponseType, audioBytes: Uint8Array, audioMimeType: string, duration: Duration): Promise<void>;
    updateUserPreferences(userId: string, nvcLevel: string, language: string, expressionDuration: bigint, country: string, languages: Array<string>, preferredLanguage: string): Promise<void>;
}
