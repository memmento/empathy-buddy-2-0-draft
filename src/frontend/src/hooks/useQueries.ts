import { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ResponseType } from "../backend";
import type {
  ArchivedResponseDTO,
  EmpathyType,
  ExpressionDTO,
  ExpressionId,
  LanguageStat,
  NotificationDTO,
  NotificationId,
  QueueJobResult,
  ResponseDTO,
  UserId,
  UserPreferences,
} from "../backend";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

/**
 * Hook to fetch all expressions from the backend.
 */
export function useGetAllExpressions() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ExpressionDTO[]>({
    queryKey: ["expressions", "all"],
    queryFn: async () => {
      if (!actor) return [];
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.getAllExpressions(principal);
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to fetch expressions waiting for a listener.
 */
export function useGetWaitingExpressions() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ExpressionDTO[]>({
    queryKey: ["expressions", "waiting"],
    queryFn: async () => {
      if (!actor) return [];
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.getWaitingExpressions(principal);
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to fetch expressions by a specific author.
 */
export function useGetExpressionsByAuthor(author: UserId) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ExpressionDTO[]>({
    queryKey: ["expressions", "author", author],
    queryFn: async () => {
      if (!actor) return [];
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.getExpressionsByAuthor(principal, author);
    },
    enabled: !!actor && !isFetching && !!author,
  });
}

/**
 * Hook to fetch a single expression by ID with full details including audio.
 */
export function useGetExpression(expressionId: ExpressionId) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ExpressionDTO>({
    queryKey: ["expression", expressionId],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not initialized");
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.getExpression(principal, expressionId);
    },
    enabled: !!actor && !isFetching && !!expressionId,
  });
}

/**
 * Hook to fetch archived responses for a specific responder.
 */
export function useGetArchivedResponses(responderId: UserId) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ArchivedResponseDTO[]>({
    queryKey: ["responses", "archived", responderId],
    queryFn: async () => {
      if (!actor) return [];
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.getArchivedResponses(principal, responderId);
    },
    enabled: !!actor && !isFetching && !!responderId,
  });
}

/**
 * Hook to submit a new expression.
 */
export function useSubmitExpression() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation<
    ExpressionId,
    Error,
    {
      author: UserId;
      audioBytes: Uint8Array;
      duration: bigint;
      empathyType: EmpathyType;
      audioMimeType: string;
      empathyTypes?: string[];
      expressionLanguage: string;
    }
  >({
    mutationFn: async ({
      author,
      audioBytes,
      duration,
      empathyType,
      audioMimeType,
      empathyTypes = [],
      expressionLanguage,
    }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.createExpression(principal, {
        author,
        audioBytes,
        duration,
        empathyType,
        audioMimeType,
        empathyTypes,
        expressionLanguage,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["expressions"],
      });
    },
  });
}

/**
 * Hook to claim a job (expression) for listening.
 */
export function useClaimJob() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation<QueueJobResult, Error, { listenerId: UserId }>({
    mutationFn: async ({ listenerId }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.claimJob(principal, listenerId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["expressions", "waiting"],
      });
    },
  });
}

/**
 * Hook to submit a presence response (no audio required).
 */
export function useSubmitPresenceResponse() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    {
      expressionId: ExpressionId;
      responderId: UserId;
    }
  >({
    mutationFn: async ({ expressionId, responderId }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      const principal = identity?.getPrincipal() || Principal.anonymous();
      const emptyAudioBytes = new Uint8Array(0);
      const placeholderMimeType = "audio/mp4";
      const zeroDuration = BigInt(0);

      await actor.submitResponse(
        principal,
        expressionId,
        responderId,
        ResponseType.presence,
        emptyAudioBytes,
        placeholderMimeType,
        zeroDuration,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expressions"] });
      queryClient.invalidateQueries({ queryKey: ["responses"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

/**
 * Hook to submit a voice response.
 */
export function useSubmitVoiceResponse() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    {
      expressionId: ExpressionId;
      responderId: UserId;
      audioBytes: Uint8Array;
      audioMimeType: string;
      duration: bigint;
    }
  >({
    mutationFn: async ({
      expressionId,
      responderId,
      audioBytes,
      audioMimeType,
      duration,
    }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      const principal = identity?.getPrincipal() || Principal.anonymous();

      await actor.submitResponse(
        principal,
        expressionId,
        responderId,
        ResponseType.voice,
        audioBytes,
        audioMimeType,
        duration,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expressions"] });
      queryClient.invalidateQueries({ queryKey: ["responses"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

/**
 * Hook to mark a response as viewed by the expression author.
 */
export function useMarkResponseViewed() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    {
      expressionId: ExpressionId;
      authorId: UserId;
    }
  >({
    mutationFn: async ({ expressionId, authorId }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      const principal = identity?.getPrincipal() || Principal.anonymous();
      await actor.markResponseViewed(principal, expressionId, authorId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expressions"] });
    },
  });
}

/**
 * Hook to fetch response details for a specific expression.
 */
export function useGetResponseDetails(expressionId: ExpressionId) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<ResponseDTO | null>({
    queryKey: ["response", expressionId],
    queryFn: async () => {
      if (!actor) return null;
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.getResponseDetails(principal, expressionId);
    },
    enabled: !!actor && !isFetching && !!expressionId,
  });
}

/**
 * Hook to link an anonymous user ID to the authenticated principal.
 */
export function useLinkUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { anonymousUserId: string }>({
    mutationFn: async ({ anonymousUserId }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      await actor.linkUser(anonymousUserId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}

/**
 * Hook to fetch notifications for a user.
 */
export function useGetNotifications(userId: UserId) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<NotificationDTO[]>({
    queryKey: ["notifications", userId],
    queryFn: async () => {
      if (!actor) return [];
      const principal = identity?.getPrincipal() || Principal.anonymous();
      return actor.listNotifications(principal, userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

/**
 * Alias for useGetNotifications for backward compatibility.
 */
export const useListNotifications = useGetNotifications;

/**
 * Hook to fetch unread notification count for a user.
 */
export function useGetUnreadCount(userId: UserId) {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<number>({
    queryKey: ["notifications", "unread", userId],
    queryFn: async () => {
      if (!actor) return 0;
      const principal = identity?.getPrincipal() || Principal.anonymous();
      const count = await actor.getUnreadCount(principal, userId);
      return Number(count);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

/**
 * Hook to mark a notification as read.
 */
export function useMarkNotificationRead() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    {
      notificationId: NotificationId;
      userId: UserId;
    }
  >({
    mutationFn: async ({ notificationId, userId }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      const principal = identity?.getPrincipal() || Principal.anonymous();
      await actor.markNotificationRead(principal, notificationId, userId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["notifications", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["notifications", "unread", variables.userId],
      });
    },
  });
}

/**
 * Hook to fetch user preferences.
 */
export function useGetUserPreferences(userId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<UserPreferences>({
    queryKey: ["userPreferences", userId],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getUserPreferences(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

/**
 * Hook to update user preferences.
 */
export function useUpdateUserPreferences() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    {
      userId: string;
      nvcLevel: string;
      language: string;
      expressionDuration: bigint;
      country: string;
      languages: string[];
      preferredLanguage: string;
    }
  >({
    mutationFn: async ({
      userId,
      nvcLevel,
      language,
      expressionDuration,
      country,
      languages,
      preferredLanguage,
    }) => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      await actor.updateUserPreferences(
        userId,
        nvcLevel,
        language,
        expressionDuration,
        country,
        languages,
        preferredLanguage,
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["userPreferences", variables.userId],
      });
    },
  });
}

/**
 * Hook to fetch public statistics - waiting expressions count.
 */
export function useGetWaitingExpressionsCount() {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ["statistics", "waitingExpressions"],
    queryFn: async () => {
      if (!actor) return 0;
      const count = await actor.getWaitingExpressionsCount();
      return Number(count);
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to fetch public statistics - total users.
 */
export function useGetTotalUsers() {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ["statistics", "totalUsers"],
    queryFn: async () => {
      if (!actor) return 0;
      const count = await actor.getTotalUsers();
      return Number(count);
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to fetch public statistics - total expressions.
 */
export function useGetTotalExpressions() {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ["statistics", "totalExpressions"],
    queryFn: async () => {
      if (!actor) return 0;
      const count = await actor.getTotalExpressions();
      return Number(count);
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to fetch public statistics - total responses.
 */
export function useGetTotalResponses() {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ["statistics", "totalResponses"],
    queryFn: async () => {
      if (!actor) return 0;
      const count = await actor.getTotalResponses();
      return Number(count);
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to fetch user counts by country.
 */
export function useGetUserCountsByCountry() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, bigint]>>({
    queryKey: ["statistics", "userCountsByCountry"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserCountsByCountry();
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to fetch user counts by language.
 */
export function useGetUserCountsByLanguage() {
  const { actor, isFetching } = useActor();

  return useQuery<LanguageStat[]>({
    queryKey: ["statistics", "userCountsByLanguage"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserCountsByLanguage();
    },
    enabled: !!actor && !isFetching,
  });
}

/**
 * Hook to permanently delete the caller's account and all associated data.
 */
export function useDeleteMyAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: async () => {
      if (!actor) {
        throw new Error("Actor not initialized");
      }
      await actor.deleteMyAccount();
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

/**
 * Hook to fetch the timestamp of the most recently created expression.
 * Returns null if no expressions exist yet.
 */
export function useGetLastExpressionTimestamp() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint | null>({
    queryKey: ["statistics", "lastExpressionTimestamp"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getLastExpressionTimestamp();
    },
    enabled: !!actor && !isFetching,
  });
}
