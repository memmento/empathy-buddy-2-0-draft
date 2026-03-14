import Int "mo:core/Int";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

actor {
  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // -----------------------------------------------------------------------
  // Types
  // -----------------------------------------------------------------------

  // Kept for stable-variable compatibility with deployed canister
  public type UserProfile = { name : Text };

  type Duration = Int;
  type Timestamp = Time.Time;
  type UserId = Text;
  type ExpressionId = Text;
  type NotificationId = Text;
  type JobKey = Text;

  type EmpathyType = {
    #presence;
    #reflection;
    #needsGuessing;
  };

  type RecordingStatus = {
    #waitingForListener;
    #claimedByListener : UserId;
    #completedByListener : { listener : UserId; completionTime : Timestamp };
    #responded : { responder : UserId; responseTime : Timestamp };
  };

  type ResponseType = { #presence; #voice };

  type AudioData = { audioBytes : [Nat8]; mimeType : Text };

  type Response = {
    responderId : UserId;
    responseType : ResponseType;
    timestamp : Timestamp;
    audioData : AudioData;
    duration : Duration;
  };

  type Expression = {
    id : ExpressionId;
    author : UserId;
    audioData : AudioData;
    duration : Duration;
    empathyType : EmpathyType;
    empathyTypes : [Text];
    expressionLanguage : Text;
    status : RecordingStatus;
    response : ?Response;
    created : Timestamp;
    responseViewed : Bool;
  };

  type Notification = {
    id : NotificationId;
    userId : UserId;
    expressionId : ExpressionId;
    responderId : UserId;
    responseType : ResponseType;
    timestamp : Timestamp;
    read : Bool;
  };

  type QueueJobResult = { #success : ExpressionDTO; #comeBackLater };

  // Old type kept for stable-variable migration (userPreferences at position 5)
  type UserPreferencesV1 = {
    nvcLevel : Text;
    language : Text;
    expressionDuration : Nat;
    country : Text;
    languages : [Text];
    preferredLanguage : Text;
  };

  // Current type with communityId (stored in userPreferencesV2 at position 9)
  public type UserPreferences = {
    nvcLevel : Text;
    language : Text;
    expressionDuration : Nat;
    country : Text;
    languages : [Text];
    preferredLanguage : Text;
    communityId : ?Nat;
  };

  // Community entity type (stored in communities HashMap at position 10)
  public type Community = {
    id : Nat;
    name : Text;
    description : ?Text;
    websiteUrl : ?Text;
  };

  // -----------------------------------------------------------------------
  // Stable variables — order must NEVER change
  // -----------------------------------------------------------------------

  // 1. userProfiles — kept for upgrade compatibility (no longer used)
  let userProfiles = Map.empty<Text, UserProfile>();
  // 2. expressions
  let expressions   = Map.empty<ExpressionId, Expression>();
  // 3. notifications
  let notifications = Map.empty<NotificationId, Notification>();
  // 4. jobs — kept for stable var order (no longer used)
  let jobs          = Map.empty<JobKey, Expression>();
  // 5. userPreferences — kept with OLD type for upgrade compatibility; migrated in postupgrade
  let userPreferences = Map.empty<Text, UserPreferencesV1>();
  // 6. userLinks
  let userLinks     = Map.empty<Text, Principal>();
  // 7. principalLinks
  let principalLinks = Map.empty<Principal, Text>();
  // 8. nextUserId
  var nextUserId : Nat = 1;
  // 9. userPreferencesV2 — new map with updated UserPreferences type (includes communityId)
  let userPreferencesV2 = Map.empty<Text, UserPreferences>();
  // 10. communities — community entity registry
  let communities = Map.empty<Nat, Community>();
  // 11. nextCommunityId — auto-increment counter
  var nextCommunityId : Nat = 0;

  // Migration: copy V1 records into V2 on first upgrade, adding communityId = null
  system func postupgrade() {
    for ((k, v) in userPreferences.entries()) {
      if (userPreferencesV2.get(k) == null) {
        userPreferencesV2.add(k, {
          nvcLevel = v.nvcLevel;
          language = v.language;
          expressionDuration = v.expressionDuration;
          country = v.country;
          languages = v.languages;
          preferredLanguage = v.preferredLanguage;
          communityId = null;
        });
      };
    };
  };

  // -----------------------------------------------------------------------
  // DTOs
  // -----------------------------------------------------------------------

  public type ExpressionDTO = {
    id : ExpressionId;
    duration : Duration;
    empathyType : EmpathyType;
    empathyTypes : [Text];
    status : RecordingStatus;
    response : ?ResponseDTO;
    created : Timestamp;
    responseViewed : Bool;
    expressionLanguage : Text;
    audioData : AudioData;
  };

  public type ResponseDTO = {
    responderId : UserId;
    responseType : ResponseType;
    timestamp : Timestamp;
    audioBytes : [Nat8];
    mimeType : Text;
    duration : Duration;
    author : ?UserId;
  };

  public type ArchivedResponseDTO = {
    responseType : ResponseType;
    timestamp : Timestamp;
    duration : Duration;
    audioData : ?AudioData;
    expressionId : ExpressionId;
  };

  public type NotificationDTO = {
    id : NotificationId;
    expressionId : ExpressionId;
    responderId : UserId;
    responseType : ResponseType;
    timestamp : Timestamp;
    read : Bool;
  };

  public type CommunityDTO = {
    id : Nat;
    name : Text;
    description : ?Text;
    websiteUrl : ?Text;
  };

  public type CreateExpressionParams = {
    author : UserId;
    audioBytes : [Nat8];
    duration : Duration;
    empathyType : EmpathyType;
    empathyTypes : [Text];
    expressionLanguage : Text;
    audioMimeType : Text;
  };

  // -----------------------------------------------------------------------
  // Helper predicates
  // -----------------------------------------------------------------------

  func matches_waitingForListener(status : RecordingStatus) : Bool {
    switch (status) { case (#waitingForListener) true; case (_) false };
  };

  // -----------------------------------------------------------------------
  // DTO converters
  // -----------------------------------------------------------------------

  func convertResponseToDTO(response : Response, author : ?UserId) : ResponseDTO {
    {
      responderId = response.responderId;
      responseType = response.responseType;
      timestamp = response.timestamp;
      audioBytes = response.audioData.audioBytes;
      mimeType = response.audioData.mimeType;
      duration = response.duration;
      author;
    };
  };

  func expressionToDTO(expression : Expression) : ExpressionDTO {
    {
      id = expression.id;
      duration = expression.duration;
      empathyType = expression.empathyType;
      empathyTypes = expression.empathyTypes;
      status = expression.status;
      response = switch (expression.response) {
        case (null) null;
        case (?r) ?convertResponseToDTO(r, ?expression.author);
      };
      created = expression.created;
      responseViewed = expression.responseViewed;
      expressionLanguage = expression.expressionLanguage;
      audioData = expression.audioData;
    };
  };

  func archivedResponseToDTO(expression : Expression, expressionId : ExpressionId) : ArchivedResponseDTO {
    let audioData = switch (expression.response) {
      case (null) null;
      case (?r) {
        switch (r.responseType) {
          case (#voice) ?{ audioBytes = r.audioData.audioBytes; mimeType = r.audioData.mimeType };
          case (#presence) null;
        };
      };
    };
    {
      responseType = switch (expression.response) {
        case (null) #presence;
        case (?r) r.responseType;
      };
      timestamp = expression.created;
      duration = expression.duration;
      audioData;
      expressionId;
    };
  };

  func notificationToDTO(n : Notification) : NotificationDTO {
    { id = n.id; expressionId = n.expressionId; responderId = n.responderId;
      responseType = n.responseType; timestamp = n.timestamp; read = n.read };
  };

  // -----------------------------------------------------------------------
  // Auth helpers
  // -----------------------------------------------------------------------

  func getUserIdForCaller(caller : Principal) : UserId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can perform this action");
    };
    switch (principalLinks.get(caller)) {
      case (?userId) userId;
      case (null) caller.toText();
    };
  };

  public query ({ caller }) func lookupUserByPrincipal() : async ?Text {
    if (caller.isAnonymous()) null else principalLinks.get(caller);
  };

  // -----------------------------------------------------------------------
  // Expression / matching helpers
  // -----------------------------------------------------------------------

  func getUserLanguages(userId : UserId) : [Text] {
    switch (userPreferencesV2.get(userId)) {
      case (null) ["en"];
      case (?prefs) {
        let hasLanguages = prefs.languages.values().any(func(l) { l != "" });
        if (not hasLanguages) [prefs.language] else prefs.languages;
      };
    };
  };

  func getLanguageExpressions(lang : Text, exprs : Map.Map<ExpressionId, Expression>, listenerId : UserId) : [Expression] {
    exprs.values().toArray().filter(func(e) {
      e.author != listenerId
      and matches_waitingForListener(e.status)
      and (e.expressionLanguage == lang or (e.expressionLanguage == "" and lang == "en"));
    });
  };

  func findOldestExpression(exprs : [Expression]) : ?Expression {
    var oldest : ?Expression = null;
    for (exp in exprs.values()) {
      switch (oldest) {
        case (null) { oldest := ?exp };
        case (?o) { if (exp.created < o.created) { oldest := ?exp } };
      };
    };
    oldest;
  };

  // Iterates langs in order; returns oldest matching expression for first lang with results.
  func findOldestMatchingExpression(langs : [Text], exprs : Map.Map<ExpressionId, Expression>, fallbackLang : Text, listenerId : UserId) : ?Expression {
    for (lang in langs.values()) {
      let l = if (lang == "") fallbackLang else lang;
      let candidates = getLanguageExpressions(l, exprs, listenerId);
      if (not candidates.isEmpty()) return findOldestExpression(candidates);
    };
    null;
  };

  // -----------------------------------------------------------------------
  // Core update methods
  // -----------------------------------------------------------------------

  public shared ({ caller }) func createExpression(_principalId : Principal, params : CreateExpressionParams) : async ExpressionId {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != params.author) Runtime.trap("Unauthorized: Can only submit expressions as yourself");
    if (params.audioBytes.size() == 0) Runtime.trap("Audio bytes cannot be empty");
    if (params.duration > 120_000_000_000) Runtime.trap("Duration exceeds maximum length");

    let expressionId = params.author.concat("_").concat(Time.now().toText());
    expressions.add(expressionId, {
      id = expressionId;
      author = params.author;
      audioData = { audioBytes = params.audioBytes; mimeType = params.audioMimeType };
      duration = params.duration;
      empathyType = params.empathyType;
      empathyTypes = params.empathyTypes;
      expressionLanguage = params.expressionLanguage;
      status = #waitingForListener;
      response = null;
      created = Time.now();
      responseViewed = false;
    });
    expressionId;
  };

  public shared ({ caller }) func claimJob(_principalId : Principal, listenerId : UserId) : async QueueJobResult {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != listenerId) Runtime.trap("Unauthorized: Can only claim jobs as yourself");

    let listenerLanguages = getUserLanguages(listenerId);
    if (listenerLanguages.isEmpty()) Runtime.trap("No valid languages found for listener");

    let preferredLanguage = listenerLanguages[0];
    switch (findOldestMatchingExpression(listenerLanguages, expressions, preferredLanguage, listenerId)) {
      case (null) #comeBackLater;
      case (?expr) {
        let updated = { expr with status = #claimedByListener(listenerId) };
        expressions.add(expr.id, updated);
        #success(expressionToDTO(updated));
      };
    };
  };

  public shared ({ caller }) func submitResponse(_principalId : Principal, expressionId : ExpressionId, responderId : UserId, responseType : ResponseType, audioBytes : [Nat8], audioMimeType : Text, duration : Duration) : async () {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != responderId) Runtime.trap("Unauthorized: Can only submit responses as yourself");

    switch (expressions.get(expressionId)) {
      case (null) Runtime.trap("Expression not found");
      case (?expression) {
        switch (responseType) {
          case (#voice) {
            if (audioBytes.size() == 0) Runtime.trap("Audio bytes cannot be empty");
            if (duration > 120_000_000_000) Runtime.trap("Duration exceeds maximum length");
          };
          case (#presence) ();
        };

        let response : Response = {
          responderId; responseType;
          timestamp = Time.now();
          audioData = { audioBytes; mimeType = audioMimeType };
          duration;
        };
        expressions.add(expressionId, {
          expression with
          status = #responded{ responder = responderId; responseTime = Time.now() };
          response = ?response;
          responseViewed = false;
        });

        let notificationId = expression.author.concat("_").concat(expressionId).concat("_").concat(Time.now().toText());
        notifications.add(notificationId, {
          id = notificationId;
          userId = expression.author;
          expressionId; responderId; responseType;
          timestamp = Time.now();
          read = false;
        });
      };
    };
  };

  public shared ({ caller }) func markResponseViewed(_principalId : Principal, expressionId : ExpressionId, authorId : UserId) : async () {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != authorId) Runtime.trap("Unauthorized: Can only mark your own responses as viewed");
    switch (expressions.get(expressionId)) {
      case (null) Runtime.trap("Expression not found");
      case (?expression) {
        if (expression.author != authorId) Runtime.trap("Only the original author can mark response as viewed");
        if (not expression.responseViewed) {
          expressions.add(expressionId, { expression with responseViewed = true });
        };
      };
    };
  };

  // -----------------------------------------------------------------------
  // Query methods
  // -----------------------------------------------------------------------

  public query ({ caller }) func getArchivedResponses(_principalId : Principal, responderId : UserId) : async [ArchivedResponseDTO] {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != responderId) Runtime.trap("Unauthorized: Can only view your own archived responses");
    expressions.toArray()
      .filter(func((_, e)) { switch (e.response) { case (?r) r.responderId == responderId; case (null) false } })
      .map(func((id, e)) { archivedResponseToDTO(e, id) });
  };

  public query ({ caller }) func getResponseDetails(_principalId : Principal, expressionId : ExpressionId) : async ?ResponseDTO {
    let callerUserId = getUserIdForCaller(caller);
    switch (expressions.get(expressionId)) {
      case (null) Runtime.trap("Expression not found");
      case (?expression) {
        let isAuthor = expression.author == callerUserId;
        let isResponder = switch (expression.response) { case (?r) r.responderId == callerUserId; case (null) false };
        if (not (isAuthor or isResponder)) Runtime.trap("Unauthorized: Can only view responses for your own expressions or responses you created");
        switch (expression.response) {
          case (?r) ?convertResponseToDTO(r, ?expression.author);
          case (null) null;
        };
      };
    };
  };

  public query ({ caller }) func getAllExpressions(_principalId : Principal) : async [ExpressionDTO] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) Runtime.trap("Unauthorized: Only admins can view all expressions");
    expressions.values().toArray().map(expressionToDTO);
  };

  public query ({ caller }) func getWaitingExpressions(_principalId : Principal) : async [ExpressionDTO] {
    let _ = getUserIdForCaller(caller);
    expressions.values().toArray().filter(func(e) { matches_waitingForListener(e.status) }).map(expressionToDTO);
  };

  public query ({ caller }) func getExpressionsByAuthor(_principalId : Principal, author : UserId) : async [ExpressionDTO] {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != author) Runtime.trap("Unauthorized: Can only view your own expressions");
    expressions.values().toArray().filter(func(e) { e.author == author }).map(expressionToDTO);
  };

  public query ({ caller }) func getExpression(_principalId : Principal, expressionId : ExpressionId) : async ExpressionDTO {
    let callerUserId = getUserIdForCaller(caller);
    switch (expressions.get(expressionId)) {
      case (null) Runtime.trap("Expression not found");
      case (?expression) {
        let isAuthor = expression.author == callerUserId;
        let hasResponded = switch (expression.response) { case (?r) r.responderId == callerUserId; case (null) false };
        let hasClaimed = switch (expression.status) { case (#claimedByListener(l)) l == callerUserId; case (_) false };
        if (not (isAuthor or hasResponded or hasClaimed)) Runtime.trap("Unauthorized: Can only view your own expressions or expressions you've interacted with");
        expressionToDTO(expression);
      };
    };
  };

  public query ({ caller }) func getLatestExpressions(_principalId : Principal, limit : Nat) : async [ExpressionDTO] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) Runtime.trap("Unauthorized: Only admins can view latest expressions");
    expressions.values().toArray()
      .sort(func(a, b) { Int.compare(a.created, b.created) })
      .sliceToArray(0, limit)
      .map(expressionToDTO);
  };

  // -----------------------------------------------------------------------
  // Community methods
  // -----------------------------------------------------------------------

  public query func getCommunities() : async [CommunityDTO] {
    communities.values().toArray().map(func(c : Community) : CommunityDTO {
      { id = c.id; name = c.name; description = c.description; websiteUrl = c.websiteUrl }
    });
  };

  public shared func addCommunity(name : Text) : async Nat {
    let id = nextCommunityId;
    communities.add(id, { id; name; description = null; websiteUrl = null });
    nextCommunityId += 1;
    id;
  };

  // -----------------------------------------------------------------------
  // User management
  // -----------------------------------------------------------------------

  public shared ({ caller }) func linkUser(anonymousUserId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) Runtime.trap("Unauthorized: Only authenticated users can link accounts");
    if (anonymousUserId.size() == 0) Runtime.trap("User id cannot be empty");
    principalLinks.add(caller, anonymousUserId);
  };

  public type UserResult = { userId : Text; isNewUser : Bool };

  public shared ({ caller }) func getOrCreateUserV2() : async UserResult {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) Runtime.trap("Unauthorized: Only authenticated users can get or create user accounts");
    switch (principalLinks.get(caller)) {
      case (?userId) { { userId; isNewUser = false } };
      case (null) {
        let newUserId = "user_" # nextUserId.toText();
        nextUserId += 1;
        userLinks.add(newUserId, caller);
        principalLinks.add(caller, newUserId);
        { userId = newUserId; isNewUser = true };
      };
    };
  };

  // -----------------------------------------------------------------------
  // Notifications
  // -----------------------------------------------------------------------

  public query ({ caller }) func listNotifications(_principalId : Principal, userId : UserId) : async [NotificationDTO] {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != userId) Runtime.trap("Unauthorized: Can only view your own notifications");
    notifications.values().toArray()
      .filter(func(n) { n.userId == userId })
      .sort(func(a, b) { Int.compare(b.timestamp, a.timestamp) })
      .map(notificationToDTO);
  };

  public query ({ caller }) func getUnreadCount(_principalId : Principal, userId : UserId) : async Nat {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != userId) Runtime.trap("Unauthorized: Can only view your own unread count");
    notifications.values().toArray().filter(func(n) { n.userId == userId and not n.read }).size();
  };

  public shared ({ caller }) func markNotificationRead(_principalId : Principal, notificationId : NotificationId, userId : UserId) : async () {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != userId) Runtime.trap("Unauthorized: Can only mark your own notifications as read");
    switch (notifications.get(notificationId)) {
      case (null) Runtime.trap("Notification not found");
      case (?notification) {
        if (notification.userId != userId) Runtime.trap("Unauthorized: This notification does not belong to you");
        if (not notification.read) {
          notifications.add(notificationId, { notification with read = true });
        };
      };
    };
  };

  // -----------------------------------------------------------------------
  // Preferences
  // -----------------------------------------------------------------------

  public query ({ caller }) func getUserPreferences(userId : Text) : async UserPreferences {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != userId) Runtime.trap("Unauthorized: Can only view your own preferences");
    switch (userPreferencesV2.get(userId)) {
      case (?prefs) {
        let hasLanguages = prefs.languages.values().any(func(l) { l != "" });
        if (not hasLanguages) return { prefs with country = ""; languages = [prefs.language]; preferredLanguage = prefs.language };
        prefs;
      };
      case (null) { { nvcLevel = "never"; language = "en"; expressionDuration = 120; country = ""; languages = ["en"]; preferredLanguage = "en"; communityId = null } };
    };
  };

  public shared ({ caller }) func updateUserPreferences(userId : Text, nvcLevel : Text, language : Text, expressionDuration : Nat, country : Text, languages : [Text], preferredLanguage : Text, communityId : ?Nat) : async () {
    let callerUserId = getUserIdForCaller(caller);
    if (callerUserId != userId) Runtime.trap("Unauthorized: Can only update your own preferences");
    userPreferencesV2.add(userId, { nvcLevel; language; expressionDuration; country; languages; preferredLanguage; communityId });
  };

  // -----------------------------------------------------------------------
  // Statistics (public)
  // -----------------------------------------------------------------------

  public query func getWaitingExpressionsCount() : async Nat {
    expressions.values().toArray().filter(func(e) { matches_waitingForListener(e.status) }).size();
  };

  public query func getTotalUsers() : async Nat { principalLinks.size() };
  public query func getTotalExpressions() : async Nat { expressions.size() };
  public query func getTotalResponses() : async Nat {
    expressions.values().toArray().filter(func(e) { e.response != null }).size();
  };

  public type LanguageStat = { language : Text; count : Nat };

  func incrementCount(m : Map.Map<Text, Nat>, key : Text) : () {
    m.add(key, switch (m.get(key)) { case (?n) n + 1; case (null) 1 });
  };

  public query func getUserCountsByCountry() : async [(Text, Nat)] {
    let m = Map.empty<Text, Nat>();
    for ((_, prefs) in userPreferencesV2.entries()) {
      incrementCount(m, if (prefs.country == "") "Unknown" else prefs.country);
    };
    m.toArray();
  };

  public query func getUserCountsByLanguage() : async [LanguageStat] {
    let m = Map.empty<Text, Nat>();
    for ((_, prefs) in userPreferencesV2.entries()) {
      let langs = if (prefs.languages.size() == 0) [prefs.language] else prefs.languages;
      for (lang in langs.values()) { if (lang != "") incrementCount(m, lang) };
    };
    m.toArray().map(func((lang, count)) { { language = lang; count } });
  };

  // -----------------------------------------------------------------------
  // Account deletion
  // -----------------------------------------------------------------------

  public shared ({ caller }) func deleteMyAccount() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) Runtime.trap("Unauthorized: Only authenticated users can delete their account");
    switch (principalLinks.get(caller)) {
      case (null) ();
      case (?userId) {
        expressions.toArray().forEach(func((_, e)) { if (e.author == userId) expressions.remove(e.id) });
        notifications.toArray().forEach(func((_, n)) { if (n.userId == userId) notifications.remove(n.id) });
        userPreferencesV2.remove(userId);
        userLinks.remove(userId);
        principalLinks.remove(caller);
      };
    };
  };

  public query ({ caller }) func getLastExpressionTimestamp() : async ?Int {
    var latest : ?Int = null;
    for ((_, e) in expressions.entries()) {
      switch (latest) {
        case (null) { latest := ?e.created };
        case (?t) { if (e.created > t) latest := ?e.created };
      };
    };
    latest;
  };
};
