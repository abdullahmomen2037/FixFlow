# The Blocks SDK: `@seliseblocks/client` 0.5.0

Studio wrote this from the SDK this app has installed (its type files), so it matches the app exactly.
Read this instead of searching `node_modules/@seliseblocks/client`; never read its compiled `dist/*.js`. Every call goes through the app's one client (`blocksClient` in `src/lib/blocks/client.ts`), as `blocksClient.<service>.<function>`. A function that returns `Promise<unknown>` has no typed answer: for `data.graphql`, the `blocks-data-gateway-crud` skill shows the response shape; otherwise read the answer defensively.

## `blocksClient.auth` (BlocksAuthenticationClient)

- `loginOptions(): Promise<BlocksLoginOption[]>` — discovers tenant login options through `GET /iam/v4/auth/login-options`.
- `login(request: BlocksAuthLoginRequest): Promise<BlocksAuthResponse>` — executes username/password login through `POST /iam/v4/auth/login`.
- `socialInitiate(clientId: string, redirectUri: string): Promise<Record<string, unknown>>` — starts social login through `GET /iam/v4/auth/social/initiate`.
- `socialCallback(request: BlocksSocialLoginRequest): Promise<BlocksAuthResponse>` — completes social login through `POST /iam/v4/auth/social/callback`.
- `refresh(request?: BlocksRefreshRequest): Promise<BlocksAuthResponse>` — refreshes an AuthController token through `POST /iam/v4/auth/refresh`.
- `switchOrganization(request: BlocksSwitchOrganizationRequest): Promise<BlocksAuthResponse>` — switches the active organization through `POST /iam/v4/auth/switch-org`.
- `userInfo(): Promise<BlocksOidcUserInfo>` — reads OIDC-style current-user info through `GET /iam/v4/auth/me`.
- `logout(request?: BlocksLogoutRequest): Promise<Record<string, unknown>>` — logs out the current session through `POST /iam/v4/auth/logout`.
- `logoutAll(request?: Record<string, unknown>): Promise<Record<string, unknown>>` — logs out all supported sessions through `POST /iam/v4/auth/logout-all`.
- `signup(request: Record<string, unknown>): Promise<Record<string, unknown>>` — registers a user through `POST /iam/v4/auth/signup`.
- `recover(request: Record<string, unknown>): Promise<Record<string, unknown>>` — starts account/password recovery through `POST /iam/v4/auth/recover`.
- `resetPassword(request: Record<string, unknown>): Promise<Record<string, unknown>>` — completes password reset through `POST /iam/v4/auth/reset-password`.
- `changePassword(request: Record<string, unknown>): Promise<Record<string, unknown>>` — changes password through `POST /iam/v4/auth/change-password`.
- `activate(request: Record<string, unknown>): Promise<Record<string, unknown>>` — activates an account through `POST /iam/v4/auth/activate`.
- `resendActivation(request: Record<string, unknown>): Promise<Record<string, unknown>>` — requests another activation message through `POST /iam/v4/auth/resend-activation`.
- `validateActivation(request: Record<string, unknown>): Promise<Record<string, unknown>>` — validates an activation payload through `POST /iam/v4/auth/validate-activation`.
- `idp.initiate(request?: BlocksIdpInitiateRequest): Promise<BlocksIdpInitiateResponse>` — starts the Blocks IAM IdP-controller browser/provider flow through `GET /iam/v4/idp/initiate`.
- `idp.redirectToProvider(request?: BlocksIdpInitiateRequest): Promise<void>` — starts hosted login and redirects the browser to IAM's returned provider URL.
- `idp.callback(callback: string | BlocksIdpCallbackRequest): Promise<BlocksAuthResponse>` — completes the Blocks IAM IdP-controller callback through `GET /iam/v4/idp/callback`.
- `idp.uiConfig<T = Record<string, unknown>>(): Promise<T>` — reads public UI configuration from `GET /iam/v4/idp/oidc-ui-config`.
- `oidc.refreshToken(request?: BlocksOidcRefreshRequest): Promise<BlocksAuthResponse>` — refreshes an OIDC-flow token through `POST /iam/v4/oidc/token` with `grant_type=refresh_token`.
- `oidc.clientCredentials(request: BlocksClientCredentialsRequest): Promise<BlocksAuthResponse>` — requests a machine token through `POST /iam/v4/oidc/token` with `grant_type=client_credentials`.
- `identityProviders.list<T = BlocksAuthPassThroughResponse>(): Promise<T>` — lists configured identity providers through `GET /iam/v4/auth/identity-providers`.
- `identityProviders.get<T = BlocksAuthPassThroughResponse>(id: string): Promise<T>` — reads one identity provider through `GET /iam/v4/auth/identity-providers/{id}`.
- `identityProviders.create<T = BlocksAuthPassThroughResponse>(request: Record<string, unknown>): Promise<T>` — creates an identity provider through `POST /iam/v4/auth/identity-providers`.
- `identityProviders.update<T = BlocksAuthPassThroughResponse>(id: string, request: Record<string, unknown>): Promise<T>` — updates an identity provider through `PUT /iam/v4/auth/identity-providers/{id}`.
- `identityProviders.updateStatus<T = BlocksAuthPassThroughResponse>(id: string, request: Record<string, unknown>): Promise<T>` — changes identity-provider status through `PATCH /iam/v4/auth/identity-providers/{id}/status`.
- `identityProviders.delete<T = BlocksAuthPassThroughResponse>(id: string): Promise<T>` — deletes an identity provider through `DELETE /iam/v4/auth/identity-providers/{id}`.
- `config.get<T = BlocksAuthPassThroughResponse>(): Promise<T>` — reads auth configuration through `GET /iam/v4/auth/config`.
- `config.update<T = BlocksAuthPassThroughResponse>(request: Record<string, unknown>): Promise<T>` — saves auth configuration through `POST /iam/v4/auth/config`.
- `userCodes.list<T = BlocksAuthPassThroughResponse>(): Promise<T>` — lists user codes through `GET /iam/v4/auth/user-codes`.
- `userCodes.generate<T = BlocksAuthPassThroughResponse>(request: Record<string, unknown>): Promise<T>` — generates a user code through `POST /iam/v4/auth/user-codes`.
- `clientCredentials.list<T = BlocksAuthPassThroughResponse>(): Promise<T>` — lists client credentials through `GET /iam/v4/auth/client-credentials`.
- `clientCredentials.save<T = BlocksAuthPassThroughResponse>(request: Record<string, unknown>): Promise<T>` — creates or updates client credentials through `POST /iam/v4/auth/client-credentials`.
- `clientCredentials.delete<T = BlocksAuthPassThroughResponse>(id: string): Promise<T>` — deletes a client credential through `DELETE /iam/v4/auth/client-credentials/{id}`.
- `accessToken(): Promise<string | undefined>` — resolves the caller-owned bearer token configured on `createBlocksClient`.
- `isAuthenticated(): Promise<boolean>` — validates the current session against IAM through `GET /iam/v4/auth/me`.
- `json<T>(path: string, options?: BlocksAuthJsonOptions): Promise<T>` — sends a JSON Auth/IdPController request and returns the parsed response body.
- `form<T>(path: string, form: Record<string, string | undefined>): Promise<T>` — sends an `application/x-www-form-urlencoded` OIDC token request.

## `blocksClient.data` (BlocksDataClient)

- `schemas.list(options?: BlocksSchemaListOptions): Promise<BlocksPagedResult<BlocksDataSchema>>` — lists Data schemas through `GET /data/v4/schemas`.
- `schemas.get(schemaName: string): Promise<BlocksPagedResult<BlocksDataSchema>>` — looks up one schema by name through `GET /data/v4/schemas`.
- `schemas.aggregation(options?: BlocksSchemaListOptions): Promise<unknown>` — reads schema summary/aggregation through `GET /data/v4/schemas/aggregation`.
- `schemas.getById(id: string): Promise<unknown>` — reads one schema definition by id through `GET /data/v4/schemas/get-by-id`.
- `schemas.info(): Promise<unknown>` — reads general schema info through `GET /data/v4/schemas/info`.
- `schemas.infoByName(schemaName: string): Promise<unknown>` — reads detailed schema info through `GET /data/v4/schemas/info-by-name`.
- `files.get(fileId: string, options?: BlocksFileGetOptions): Promise<unknown>` — reads one file record through the current file download operation.
- `files.getMany(request: BlocksFileListRequest): Promise<unknown>` — batch-reads file metadata and download URLs.
- `files.info(request: BlocksFileInfoListRequest): Promise<unknown>` — lists file records and metadata.
- `files.presignedUploadUrl(request: BlocksFileUploadRequest): Promise<unknown>` — creates file/version metadata and requests a pre-signed upload URL.
- `files.uploadToUrl(request: BlocksUploadToUrlRequest): Promise<unknown>` — uploads binary content to a pre-signed storage URL.
- `files.completeUpload(request: BlocksFileCompleteUploadRequest): Promise<BlocksFileCompleteUploadResponse>` — tells Storage the upload to the pre-signed URL finished, and returns the file's verification status.
- `files.uploadToLocalStorage(request: BlocksLocalStorageUploadRequest): Promise<unknown>` — creates a file/version and uploads its bytes to local storage.
- `files.delete(request: BlocksFileDeleteRequest): Promise<unknown>` — moves a file to trash or permanently deletes it.
- `files.updateAdditionalInfo(request: BlocksFileUpdateAdditionalInfoRequest): Promise<unknown>` — updates file additional properties.
- `files.versions(request: BlocksFileVersionsRequest): Promise<unknown>`
- `files.createVersion(request: BlocksFileCreateVersionRequest): Promise<unknown>`
- `files.copy(request: BlocksFileCopyRequest): Promise<unknown>`
- `files.move(request: BlocksFileMoveRequest): Promise<unknown>`
- `files.rename(request: BlocksFileRenameRequest): Promise<unknown>`
- `directories.create(request: BlocksDirectoryCreateRequest): Promise<unknown>`
- `directories.get(directoryId: string): Promise<unknown>`
- `directories.update(request: BlocksDirectoryUpdateRequest): Promise<unknown>`
- `directories.delete(request: BlocksDirectoryDeleteRequest): Promise<unknown>`
- `directories.move(request: BlocksDirectoryMoveRequest): Promise<unknown>`
- `objects.list(request?: BlocksStorageObjectListRequest): Promise<BlocksStorageObjectsResponse>`
- `objects.search(request: BlocksStorageObjectSearchRequest): Promise<BlocksStorageObjectsResponse>`
- `objects.trash(request?: BlocksStorageObjectPageRequest): Promise<BlocksStorageObjectsResponse>`
- `objects.shared(request?: BlocksStorageObjectPageRequest): Promise<BlocksStorageObjectsResponse>`
- `objects.restore(request: BlocksStorageResourceRequest): Promise<unknown>`
- `objects.deleteFromTrash(request: BlocksStorageResourceRequest): Promise<unknown>`
- `objects.accessPolicies(resourceId: string): Promise<unknown>`
- `objects.grantAccess(request: BlocksStorageAccessPolicyRequest): Promise<unknown>`
- `objects.updateAccess(request: BlocksStorageAccessPolicyRequest): Promise<unknown>`
- `objects.revokeAccess(request: BlocksStorageRevokeAccessRequest): Promise<unknown>`
- `objects.resolveAccess(resourceId: string): Promise<unknown>`
- `objects.toggleInheritance(request: BlocksStorageToggleInheritanceRequest): Promise<unknown>`
- `objects.share(request: BlocksStorageShareRequest): Promise<unknown>`
- `validations.list(options?: BlocksSchemaValidationListOptions): Promise<unknown>` — lists field validation rules through `GET /data/v4/data-validations`.
- `validations.getById(id: string): Promise<unknown>` — reads one validation rule through `GET /data/v4/data-validations/get-by-id`.
- `validations.bySchemaId(schemaId: string): Promise<unknown>` — reads all validations for a schema through `GET /data/v4/data-validations/by-schema-id`.
- `validations.bySchemaAndField(options: BlocksSchemaFieldValidationOptions): Promise<unknown>` — reads validation for one schema field through `GET /data/v4/data-validations/by-schema-and-field`.
- `graphql(request: BlocksGraphqlRequest): Promise<unknown>` — executes a GraphQL operation through `POST /data/v4/gateway`.
- `utilities.generateRegex(request: BlocksRegexGenerateRequest): Promise<unknown>` — generates a regex pattern through `POST /data/v4/regex/generate-regex`.
- `utilities.mockData(): Promise<unknown>` — reads mock data through `GET /data/v4/mock-data`.
- `collection<T = Record<string, unknown>>(schemaName: string, options?: BlocksDataCollectionOptions): BlocksDataCollection<T>` — creates CRUD helpers for a Data runtime collection.

## `blocksClient.iam` (BlocksIAMClient)

- `me(): Promise<BlocksMeResponse>` — Current authenticated IAM account from `GET /iam/v4/iam/me`.
- `updateMe(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — Updates the current authenticated user's IAM profile through `POST /iam/v4/iam/me`.
- `users.create(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — creates a user through `POST /iam/v4/iam/users/create`.
- `users.update(id: string, request: Record<string, unknown>): Promise<BlocksBaseResponse>` — updates a user through `POST /iam/v4/iam/users/{id}`.
- `users.deactivate(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — deactivates a user through `POST /iam/v4/iam/users/deactivate`.
- `users.activate(request: BlocksActivateUserRequest): Promise<BlocksBaseResponse>` — activates a user through `POST /iam/v4/iam/users/activate`.
- `users.list(request?: BlocksIamListRequest): Promise<BlocksGetUsersResponse>` — queries users through `POST /iam/v4/iam/users`.
- `users.get(id: string, options?: { organizationId?: string; }): Promise<BlocksGetUserResponse>` — reads one user through `GET /iam/v4/iam/users/{id}`.
- `users.updateAccess(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — updates user access through `POST /iam/v4/iam/users/access`.
- `users.revokeAccess(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — revokes user access through `POST /iam/v4/iam/users/revoke-access`.
- `users.emailAvailable(query: { email?: string; Email?: string; } & Record<string, string | undefined>): Promise<{ isAvailable?: boolean; IsAvailable?: boolean; }>` — checks email availability through `POST /iam/v4/iam/email/available`.
- `users.exists(email: string): Promise<unknown>` — checks whether a user exists through `POST /iam/v4/iam/users/exists`.
- `permissions.create(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — creates a permission through `POST /iam/v4/iam/permissions/create`.
- `permissions.update(id: string, request: Record<string, unknown>): Promise<BlocksBaseResponse>` — updates a permission through `POST /iam/v4/iam/permissions/{id}`.
- `permissions.list(request?: BlocksIamListRequest): Promise<BlocksGetPermissionsResponse>` — queries permissions through `POST /iam/v4/iam/permissions`.
- `permissions.bySeverity(): Promise<unknown[]>` — groups permissions by severity through `GET /iam/v4/iam/permissions/by-severity`.
- `permissions.get(id: string): Promise<BlocksGetPermissionResponse>` — reads one permission through `GET /iam/v4/iam/permissions/{id}`.
- `roles.create(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — creates a role through `POST /iam/v4/iam/roles/create`.
- `roles.update(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — updates a role through `POST /iam/v4/iam/roles/update`.
- `roles.list(request?: BlocksIamListRequest): Promise<BlocksGetRolesResponse>` — queries roles through `POST /iam/v4/iam/roles`.
- `roles.get(id: string): Promise<BlocksGetRoleResponse>` — reads one role through `GET /iam/v4/iam/roles/{id}`.
- `roles.assignPermissions(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — assigns permissions to a role through `POST /iam/v4/iam/roles/assign-permissions`.
- `roles.assignable(): Promise<unknown>` — lists assignable roles through `GET /iam/v4/iam/roles/assignable`.
- `resources.groups(): Promise<unknown[]>` — lists resource groups through `GET /iam/v4/iam/resource-groups`.
- `resources.features(query?: Record<string, string | number | boolean | undefined>): Promise<unknown[]>` — lists feature/resource flags through `GET /iam/v4/iam/resource/features`.
- `organizations.create(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — creates an organization through `POST /iam/v4/iam/organizations/create`.
- `organizations.update(id: string, request: Record<string, unknown>): Promise<BlocksBaseResponse>` — updates an organization through `POST /iam/v4/iam/organizations/{id}`.
- `organizations.list(query?: Record<string, string | number | boolean | ReadonlyArray<string> | undefined>): Promise<BlocksGetOrganizationsResponse>` — lists organizations through `GET /iam/v4/iam/organizations`.
- `organizations.get(id: string): Promise<BlocksGetOrganizationResponse>` — reads one organization through `GET /iam/v4/iam/organizations/{id}`.
- `organizations.my(): Promise<BlocksGetMyOrganizationsResponse>` — lists current-user organizations through `GET /iam/v4/iam/organizations/my`.
- `organizations.getConfig(): Promise<Record<string, unknown>>` — reads organization configuration through `GET /iam/v4/iam/organizations/config`.
- `organizations.saveConfig(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — saves organization configuration through `POST /iam/v4/iam/organizations/config`.
- `signupSettings.get(): Promise<Record<string, unknown>>` — reads signup settings through `GET /iam/v4/iam/signup-settings`.
- `signupSettings.save(request: Record<string, unknown>): Promise<BlocksBaseResponse>` — saves signup settings through `POST /iam/v4/iam/signup-settings`.

## `blocksClient.localization` (BlocksLocalizationClient)

- `languages(): Promise<BlocksLocalizationLanguage[]>` — lists available languages through `GET /localization/v4/Language/Gets`.
- `modules(): Promise<BlocksLocalizationModule[]>` — lists available localization modules through `GET /localization/v4/Module/Gets`.
- `translations(moduleName: string, language: string): Promise<BlocksLocalizationDictionary>` — loads one module dictionary through `GET /localization/v4/Key/GetUilmFile`.
- `languagesForCurrentTenant(): Promise<BlocksLocalizationLanguage[]>` — lists languages resolved for the active Blocks tenant through `GET /localization/v4/Language/GetLanguagesForCurrentTenant`.
- `modulesForCurrentTenant(): Promise<BlocksLocalizationModule[]>` — lists localization modules resolved for the active Blocks tenant through `GET /localization/v4/Module/GetModulesForCurrentTenant`.
- `cloudTranslations(moduleName: string, language: string): Promise<BlocksLocalizationDictionary>` — loads the authorized cloud UILM dictionary through `GET /localization/v4/Key/GetCloudUilmFile`.
- `keysByNames(request: BlocksLocalizationKeysByNamesRequest): Promise<BlocksLocalizationKeysByNamesResponse>` — retrieves exact localization key records through `POST /localization/v4/Key/GetsByKeyNames`.
- `load(language: string, modules: string[]): Promise<BlocksLocalizationDictionary>` — loads multiple module dictionaries and merges them.
- `loadCloud(language: string, modules: string[]): Promise<BlocksLocalizationDictionary>` — loads multiple authorized cloud UILM dictionaries and merges them.
- `t(key: string, fallback?: string, options?: { language?: string; moduleName?: string; }): string` — resolves a translated string from dictionaries already loaded by `translations()` or `load()`.

## `BlocksFunctionError` (BlocksFunctionError)

- `code: BlocksFunctionErrorCode`
- `fix: string`
- `requestId: string`
- `retryAfterSeconds: number` — Seconds the platform asked to wait (`Retry-After`, on 429/503), when it said.
- `retryable: boolean` — True when the same call may work later without a change: 429 (rate limit), 502/503 (starting after sleep,

## `blocksClient.logic.functions` (BlocksFunctionsClient)

- `url(target: string, path?: string): string` — the absolute public URL of a function (optionally with a sub-path).
- `invoke<T = unknown>(target: string, options?: BlocksFunctionInvokeOptions): Promise<BlocksFunctionAnswer<T>>` — calls a function and returns its answer (status, headers, body).
- `invokeRaw(target: string, options?: BlocksFunctionInvokeOptions): Promise<Response>` — calls a function and returns the unread `Response`.
- `call<T = unknown>(target: string, options?: BlocksFunctionInvokeOptions): Promise<T>` — calls a function and returns its value.

## `blocksClient.logic` (BlocksLogicClient)

- `functions: BlocksFunctionsClient`
- `proxy: BlocksProxyClient`

## `blocksClient.logic.proxy` (BlocksProxyClient)

- `url(slug: string, path?: string): string` — the absolute gateway URL of a proxy route.
- `request<T = unknown>(slug: string, options?: BlocksProxyRequestOptions): Promise<T>` — calls the upstream through the proxy and returns the parsed response body.
- `requestRaw(slug: string, options?: BlocksProxyRequestOptions): Promise<Response>` — the same call, returning the unread `Response`.

## `blocksClient.mail` (BlocksMailClient)

- `send(request: BlocksSendMailRequest): Promise<BlocksMailPassThroughResponse>` — sends an email through `POST /logic/v4/Mail/Send` using the tenant's default mail configuration.
- `sendToAny(request: BlocksSendMailToAnyRequest): Promise<BlocksMailPassThroughResponse>` — sends an email through `POST /logic/v4/Mail/SendToAny`.

## `blocksClient.mfa` (BlocksMfaClient)

- `config(): Promise<BlocksMfaConfig>` — reads the tenant's current MFA policy through `GET /iam/v4/mfa/config`.
- `saveConfig(request: BlocksMfaConfigSaveRequest): Promise<BlocksMfaPassThroughResponse>` — saves the tenant's MFA policy through `POST /iam/v4/mfa/config`.
- `totp.setup(): Promise<BlocksMfaPassThroughResponse>` — starts TOTP enrollment through `POST /iam/v4/mfa/totp/setup`.
- `totp.verifySetup(request: BlocksMfaVerifyTotpSetupRequest): Promise<BlocksMfaPassThroughResponse>` — confirms TOTP enrollment through `POST /iam/v4/mfa/totp/verify-setup`.
- `generate(request: BlocksMfaGenerateRequest): Promise<BlocksMfaPassThroughResponse>` — sends an OTP challenge through `POST /iam/v4/mfa/generate`.
- `resend(request: BlocksMfaResendRequest): Promise<BlocksMfaPassThroughResponse>` — resends a pending OTP through `POST /iam/v4/mfa/resend`.
- `verify(request: BlocksMfaVerifyRequest): Promise<BlocksMfaPassThroughResponse>` — verifies an OTP or step-up challenge through `POST /iam/v4/mfa/verify`.
- `setMethod(request: BlocksMfaSetMethodRequest): Promise<BlocksMfaPassThroughResponse>` — sets the signed-in user's active MFA method through `PUT /iam/v4/mfa/method`.
- `disable(): Promise<BlocksMfaPassThroughResponse>` — disables MFA for the signed-in user through `POST /iam/v4/mfa/disable`.
- `backupCodes.list(): Promise<BlocksMfaPassThroughResponse>` — lists the signed-in user's backup codes through `GET /iam/v4/mfa/backup-codes`.
- `backupCodes.generate(): Promise<BlocksMfaPassThroughResponse>` — generates a fresh set of backup codes through `POST /iam/v4/mfa/backup-codes/generate`.
- `backupCodes.use(request: BlocksMfaBackupCodeUseRequest): Promise<BlocksMfaPassThroughResponse>` — consumes one backup code through `POST /iam/v4/mfa/backup-codes/use`.

## `blocksClient.notifier` (BlocksNotifierClient)

- `notify(request: BlocksNotifyRequest): Promise<BlocksNotifierPassThroughResponse>` — pushes a notification through `POST /logic/v4/Notifier/Notify`.
- `getUnreadNotificationsBySubscriptionFilter(request: BlocksGetUnreadNotificationsBySubscriptionFilterRequest): Promise<BlocksOfflineNotification[]>` — reads unread notifications matching a subscription filter through `GET /logic/v4/Notifier/GetUnreadNotificationsBySubscriptionFilter`.
- `getNotifications(options?: BlocksGetNotificationsOptions): Promise<BlocksGetNotificationsResponse>` — lists the signed-in user's notifications through `GET /logic/v4/Notifier/GetNotifications`.
- `markAllNotificationAsRead(): Promise<BlocksNotifierPassThroughResponse>` — marks every notification read through `POST /logic/v4/Notifier/MarkAllNotificationAsRead`.
- `markNotificationAsRead(request: BlocksMarkNotificationAsReadRequest): Promise<BlocksNotifierPassThroughResponse>` — marks one notification read through `POST /logic/v4/Notifier/MarkNotificationAsRead`.

## Types the functions take and return

### auth

```ts
export type BlocksAuthResponse<T = Record<string, unknown>> = T & {
    access_token?: string;
    accessToken?: string;
    data?: Record<string, unknown>;
    error?: string;
    error_description?: string;
    expires_in?: number;
    expiresIn?: number;
    id_token?: string;
    idToken?: string;
    refresh_token?: string;
    refreshToken?: string;
    scope?: string;
    token_type?: string;
    tokenType?: string;
};
export type BlocksIdpInitiateRequest = {
    clientId?: string;
    forwardedTo?: string;
    redirectUri?: string;
};
export type BlocksIdpInitiateResponse = {
    redirect_uri?: string;
    redirectUri?: string;
};
export type BlocksIdpCallbackRequest = {
    code?: string;
    error?: string;
    error_description?: string;
    state?: string;
};
export type BlocksLoginOption = Record<string, unknown>;
export type BlocksOidcUserInfo = Record<string, unknown> & {
    email?: string;
    name?: string;
    picture?: string;
    sub?: string;
};
export type BlocksAuthLoginRequest = Record<string, unknown> & {
    captchaCode?: string;
    language?: string;
    password?: string;
    rememberMe?: boolean;
    username?: string;
};
export type BlocksSocialLoginRequest = Record<string, unknown> & {
    code?: string;
    redirectUri?: string;
    state?: string;
};
export type BlocksRefreshRequest = Record<string, unknown> & {
    refreshToken?: string;
};
export type BlocksLogoutRequest = Record<string, unknown> & {
    refreshToken?: string;
};
export type BlocksSwitchOrganizationRequest = Record<string, unknown> & {
    organizationId?: string;
    refreshToken?: string;
};
export type BlocksOidcRefreshRequest = {
    clientId?: string;
    refreshToken?: string;
    scope?: string;
};
export type BlocksClientCredentialsRequest = {
    clientId: string;
    clientSecret: string;
    scope?: string;
};
export type BlocksAuthPassThroughResponse = Record<string, unknown>;
export type BlocksAuthJsonOptions = {
    auth?: boolean;
    body?: unknown;
    method?: string;
    query?: Record<string, string | undefined>;
};
```

### data

```ts
export type BlocksPagedResult<T> = {
    data?: {
        items?: T[];
        totalCount?: number;
    };
    errors?: unknown;
    httpStatusCode?: number;
    isSuccess?: boolean;
    message?: string | null;
};
export type BlocksDataListOptions = {
    fields?: string[];
    filter?: Record<string, unknown> | string;
    pageNo?: number;
    pageSize?: number;
    query?: Record<string, boolean | number | string | undefined>;
    sort?: Record<string, unknown> | string;
};
export type BlocksDataCollectionOptions = {
    fields?: string[];
};
export type BlocksDataDeleteOptions = {
    hardDelete?: boolean;
};
export type BlocksDataGetOptions = {
    fields?: string[];
};
export type BlocksDataCollection<T = Record<string, unknown>> = {
    create(payload: Partial<T>): Promise<unknown>;
    delete(itemId: string, options?: BlocksDataDeleteOptions): Promise<unknown>;
    get(itemId: string, options?: BlocksDataGetOptions): Promise<unknown>;
    list(options?: BlocksDataListOptions): Promise<unknown>;
    update(itemId: string, payload: Partial<T>): Promise<unknown>;
};
export type BlocksDataSchema = Record<string, unknown> & {
    schemaName?: string;
};
export type BlocksSchemaListOptions = {
    collectionName?: string;
    keyword?: string;
    pageNo?: number;
    pageSize?: number;
    schemaName?: string;
    schemaType?: number;
    sortBy?: string;
    sortDescending?: boolean;
};
export type BlocksSchemaValidationListOptions = BlocksSchemaListOptions & {
    fieldName?: string;
    schemaId?: string;
};
export type BlocksSchemaFieldValidationOptions = {
    fieldName: string;
    schemaId: string;
};
export type BlocksRegexGenerateRequest = Record<string, unknown> & {
    description: string;
};
export type BlocksGraphqlRequest = {
    headers?: HeadersInit;
    operationName?: string;
    query: string;
    variables?: Record<string, unknown>;
};
export type BlocksFileUploadRequest = Record<string, unknown> & {
    accessModifier?: string;
    additionalProperties?: Record<string, string>;
    configurationName?: string;
    contentType?: string;
    fileName?: string;
    itemId?: string;
    metaData?: string;
    moduleName?: number | string;
    name?: string;
    parentDirectoryId?: string;
    tags?: string;
};
export type BlocksFileListRequest = Record<string, unknown> & {
    configurationName?: string;
    fileIds?: string[];
};
export type BlocksFileInfoListRequest = Record<string, unknown> & {
    filter?: Record<string, unknown>;
    page?: number;
    pageNo?: number;
    pageSize?: number;
    sort?: {
        isDescending?: boolean;
        property?: string;
    };
};
export type BlocksFileGetOptions = {
    configurationName?: string;
    version?: number;
};
export type BlocksFileDeleteRequest = Record<string, unknown> & {
    configurationName?: string;
    eventQueueName?: string;
    fileId: string;
    permanent: boolean;
};
export type BlocksFileUpdateAdditionalInfoRequest = Record<string, unknown> & {
    additionalProperties?: Record<string, string>;
    itemId: string;
};
export type BlocksLocalStorageUploadRequest = Record<string, unknown> & {
    accessModifier?: string;
    additionalProperties?: Record<string, string>;
    configurationName?: string;
    file: Blob;
    itemId?: string;
    metaData?: string;
    name: string;
    parentDirectoryId?: string;
    tags?: string | string[];
};
export type BlocksFileCompleteUploadRequest = {
    fileId: string;
    fileVersionId: string;
};
export type BlocksFileVerificationStatus = "Unverified" | "Quarantined" | "Verified" | "Rejected";
export type BlocksFileCompleteUploadResponse = {
    errors?: unknown;
    fileId: string;
    fileVersionId: string;
    isSuccess: boolean;
    rejectionReason?: string | null;
    verificationStatus: BlocksFileVerificationStatus;
};
export type BlocksUploadToUrlRequest = {
    body: Blob | ArrayBuffer | ArrayBufferView | ReadableStream;
    contentType?: string;
    headers?: HeadersInit;
    url: string;
};
export type BlocksStorageObjectType = "directory" | "file";
export type BlocksStorageResourceType = "Directory" | "File";
export type BlocksStoragePrincipalType = "User" | "Role" | "Everyone" | "Organization";
export type BlocksStoragePermission = "View" | "Download" | "Edit" | "Delete" | "Manage" | "Owner";
export type BlocksStorageEffect = "Allow" | "Deny";
export type BlocksStoragePermissionFlags = {
    canDelete: boolean;
    canDownload: boolean;
    canEdit: boolean;
    canManage: boolean;
    canOwner: boolean;
    canView: boolean;
};
export type BlocksStorageObject = {
    childDirectoryCount?: number;
    childFileCount?: number;
    contentType?: string;
    createdBy?: string;
    createdDate: string;
    currentVersion?: number;
    extension?: string;
    isDefault: boolean;
    itemId: string;
    lastUpdatedDate: string;
    name: string;
    parentDirectoryId?: string;
    permissions: BlocksStoragePermissionFlags;
    sizeInBytes: number;
    type: BlocksStorageObjectType;
};
export type BlocksStorageObjectsResponse = {
    hasMore: boolean;
    items: BlocksStorageObject[];
    nextCursor?: string;
    totalChildCount: number;
};
export type BlocksStorageObjectListRequest = {
    cursor?: string;
    limit?: number;
    moduleName?: number;
    parentDirectoryId?: string;
    search?: string;
    type?: BlocksStorageObjectType;
};
export type BlocksStorageObjectSearchRequest = {
    cursor?: string;
    directoryId?: string;
    limit?: number;
    query: string;
    type?: BlocksStorageObjectType;
};
export type BlocksStorageObjectPageRequest = {
    cursor?: string;
    limit?: number;
    type?: BlocksStorageObjectType;
};
export type BlocksDirectoryCreateRequest = {
    allowedFileExtensions?: string[];
    configurationName?: string;
    description?: string;
    moduleName?: number;
    name: string;
    parentDirectoryId?: string;
};
export type BlocksDirectoryUpdateRequest = {
    description?: string;
    directoryId: string;
    name?: string;
};
export type BlocksDirectoryDeleteRequest = {
    directoryId: string;
    permanent: boolean;
};
export type BlocksDirectoryMoveRequest = {
    directoryId: string;
    targetDirectoryId?: string;
};
export type BlocksFileVersionsRequest = {
    cursor?: string;
    fileId: string;
    limit?: number;
};
export type BlocksFileCreateVersionRequest = {
    configurationName?: string;
    fileId: string;
};
export type BlocksFileCopyRequest = {
    copyAccessPolicies?: boolean;
    fileId: string;
    targetDirectoryId: string;
};
export type BlocksFileMoveRequest = {
    fileId: string;
    targetDirectoryId: string;
};
export type BlocksFileRenameRequest = {
    fileId: string;
    name: string;
};
export type BlocksStorageResourceRequest = {
    resourceId: string;
};
export type BlocksStorageAccessPolicyRequest = {
    effect?: BlocksStorageEffect;
    expiresAt?: string;
    permission: BlocksStoragePermission;
    policyItemId?: string;
    principalId?: string;
    principalType: BlocksStoragePrincipalType;
    priority?: number;
    resourceId: string;
    resourceType: BlocksStorageResourceType;
};
export type BlocksStorageRevokeAccessRequest = {
    policyItemId: string;
    resourceId: string;
};
export type BlocksStorageToggleInheritanceRequest = {
    inheritsParentAccess: boolean;
    resourceId: string;
};
export type BlocksStorageShareRequest = {
    expiresAt?: string;
    permission: BlocksStoragePermission;
    principalId?: string;
    principalType: BlocksStoragePrincipalType;
    resourceId: string;
    resourceType: BlocksStorageResourceType;
};
```

### iam

```ts
export type BlocksActivateUserRequest = {
    userId: string;
    reason: string;
};
export type BlocksBaseResponse = Record<string, unknown> & {
    errors?: unknown;
    isSuccess?: boolean;
    message?: string;
};
export type BlocksQueryResponse<T = unknown> = BlocksBaseResponse & {
    data?: T;
};
export type BlocksQueryListResponse<T = unknown> = BlocksBaseResponse & {
    data?: T[];
    pageNo?: number;
    pageSize?: number;
    totalCount?: number;
};
export type BlocksUser = Record<string, unknown> & {
    active?: boolean;
    email?: string;
    firstName?: string;
    itemId?: string;
    language?: string;
    lastName?: string;
    permissions?: string[];
    roles?: string[];
    status?: number;
};
export type BlocksPermission = Record<string, unknown> & {
    itemId?: string;
    resource?: string;
    roles?: string[];
};
export type BlocksRole = Record<string, unknown> & {
    itemId?: string;
    name?: string;
    slug?: string;
};
export type BlocksOrganization = Record<string, unknown> & {
    itemId?: string;
    name?: string;
};
export type BlocksIamListRequest<TFilter = Record<string, unknown>> = Record<string, unknown> & {
    filter?: TFilter;
    pageNo?: number;
    pageNumber?: number;
    pageSize?: number;
    search?: string;
};
export type BlocksMeResponse = BlocksQueryResponse<BlocksUser>;
export type BlocksGetUserResponse = BlocksQueryResponse<BlocksUser>;
export type BlocksGetUsersResponse = BlocksQueryListResponse<BlocksUser>;
export type BlocksGetPermissionResponse = BlocksQueryResponse<BlocksPermission>;
export type BlocksGetPermissionsResponse = BlocksQueryListResponse<BlocksPermission>;
export type BlocksGetRoleResponse = BlocksQueryResponse<BlocksRole>;
export type BlocksGetRolesResponse = BlocksQueryListResponse<BlocksRole>;
export type BlocksGetOrganizationResponse = BlocksQueryResponse<BlocksOrganization>;
export type BlocksGetOrganizationsResponse = BlocksQueryListResponse<BlocksOrganization>;
export type BlocksGetMyOrganizationsResponse = BlocksBaseResponse & {
    organizations?: BlocksOrganization[];
};
```

### localization

```ts
export type BlocksLocalizationLanguage = Record<string, unknown> & {
    itemId?: string;
    code?: string;
    culture?: string;
    displayName?: string;
    isDefault?: boolean;
    languageCode?: string;
    languageName?: string;
    name?: string;
};
export type BlocksLocalizationModule = Record<string, unknown> & {
    itemId?: string;
    moduleName?: string;
    name?: string;
};
export type BlocksLocalizationDictionary = Record<string, string>;
export type BlocksLocalizationTranslationOptions = {
    language: string;
    moduleName: string;
};
export type BlocksLocalizationKeyResource = {
    characterLength?: number;
    culture?: string;
    value?: string;
};
export type BlocksLocalizationKey = Record<string, unknown> & {
    context?: string;
    isNewKey?: boolean;
    isPartiallyTranslated?: boolean;
    itemId?: string;
    keyName?: string;
    moduleId?: string;
    resources?: BlocksLocalizationKeyResource[];
    routes?: string[];
};
export type BlocksLocalizationKeysByNamesRequest = {
    keyNames: string[];
    moduleId?: string;
};
export type BlocksLocalizationKeysByNamesResponse = Record<string, unknown> & {
    keys?: BlocksLocalizationKey[];
    errorMessage?: string;
};
```

### logic

```ts
export type BlocksHttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type BlocksQueryValue = boolean | number | string | ReadonlyArray<boolean | number | string>;
export type BlocksFunctionInvokeOptions = {
    body?: unknown;
    headers?: HeadersInit;
    method?: BlocksHttpMethod;
    path?: string;
    query?: Record<string, BlocksQueryValue | undefined>;
    auth?: boolean;
    signal?: AbortSignal;
};
export type BlocksFunctionAnswer<T = unknown> = {
    status: number;
    headers: Headers;
    body: T;
    requestId?: string;
};
export type BlocksFunctionErrorCode = "FN_NO_KEY" | "FN_NO_TOKEN" | "FN_USER_CONTEXT_EXPIRED" | "FN_BAD_TOKEN" | "FN_ACCESS_CHANGED" | "FN_WRONG_TENANT" | "FN_FORBIDDEN" | "FN_ORIGIN_NOT_ALLOWED" | "FN_NOT_FOUND" | "FN_ROUTE_NOT_FOUND" | "FN_INVALID_INPUT" | "FN_BODY_TOO_LARGE" | "FN_RATE_LIMIT" | "FN_TENANT_DISABLED" | "FN_TENANT_PAUSED" | "FN_FUNCTION_PAUSED" | "FN_WEBSOCKETS_OFF" | "FN_TENANT_NOT_FOUND" | "FN_PROJECT_NOT_READY" | "FN_WAKING" | "FN_MIDDLEWARE_TIMEOUT" | "FN_TIMEOUT" | "FN_ACCESS_UNAVAILABLE" | "FN_ERROR" | (string & {});
export type BlocksFunctionErrorBody = {
    code: BlocksFunctionErrorCode;
    message: string;
    fix: string;
    requestId: string;
};
export type BlocksProxyRequestOptions = {
    body?: unknown;
    headers?: HeadersInit;
    method?: BlocksHttpMethod;
    path?: string;
    query?: Record<string, BlocksQueryValue | undefined>;
    auth?: boolean;
    signal?: AbortSignal;
};
```

### mail

```ts
export type BlocksSendMailRequest = {
    attachments?: string[];
    bcc?: string[];
    bodyDataContext?: Record<string, string>;
    cc?: string[];
    language?: string;
    projectKey?: string;
    purpose?: string;
    replyTo?: string[];
    sendPhoneNumberAsEmail?: boolean;
    subjectDataContext?: Record<string, string>;
    to?: string[];
};
export type BlocksSendMailToAnyRequest = BlocksSendMailRequest & {
    isTestMail?: boolean;
};
export type BlocksMailPassThroughResponse = Record<string, unknown>;
```

### mfa

```ts
export type BlocksMfaConfig = Record<string, unknown> & {
    allowBackupCodes?: boolean;
    allowUserOptOut?: boolean;
    backupCodesCount?: number;
    enableMfa?: boolean;
    requireMfaForAllUsers?: boolean;
    userMfaType?: number[];
};
export type BlocksMfaConfigSaveRequest = Record<string, unknown> & {
    allowBackupCodes?: boolean;
    allowUserOptOut?: boolean;
    backupCodesCount?: number;
    enableMfa?: boolean;
    mfaExemptRoles?: string[];
    mfaRequiredRoles?: string[];
    mfaTemplate?: {
        templateId?: string;
        templateName?: string;
    };
    requireMfaForAllUsers?: boolean;
    userMfaType?: number[];
};
export type BlocksMfaGenerateRequest = {
    mfaType: number;
    sendPhoneNumberAsEmailDomain?: string;
};
export type BlocksMfaResendRequest = {
    mfaId: string;
    sendPhoneNumberAsEmailDomain?: string;
};
export type BlocksMfaVerifyRequest = {
    authType: number;
    isFromTokenCall?: boolean;
    mfaId: string;
    verificationCode: string;
};
export type BlocksMfaSetMethodRequest = {
    mfaType: number;
};
export type BlocksMfaVerifyTotpSetupRequest = {
    code: string;
};
export type BlocksMfaBackupCodeUseRequest = {
    code: string;
    userId: string;
};
export type BlocksMfaPassThroughResponse = Record<string, unknown>;
```

### notifier

```ts
export type BlocksNotifierSubscriptionFilter = {
    actionName?: string;
    context?: string;
    value?: string;
};
export type BlocksNotifyRequest = {
    configurationName: string;
    connectionId?: string;
    contentAvailable?: boolean;
    denormalizedPayload: string;
    organizationIds?: string[];
    responseKey?: string;
    responseValue?: string;
    roles?: string[];
    saveDenormalizedPayloadAsAnObject?: boolean;
    subscriptionFilters?: BlocksNotifierSubscriptionFilter[];
    userIds?: string[];
};
export type BlocksGetUnreadNotificationsBySubscriptionFilterRequest = {
    orderBy?: 1 | 2;
    subscriptionFilterData?: BlocksNotifierSubscriptionFilter;
    userId?: string;
};
export type BlocksGetNotificationsOptions = {
    filter?: string;
    isUnreadOnly?: boolean;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortDescending?: boolean;
};
export type BlocksOfflineNotification = Record<string, unknown> & {
    correlationId?: string;
    createdTime?: string;
    denormalizedPayload?: string;
    id?: string;
    isRead?: boolean;
    payload?: string;
    readByRoles?: string[];
    readByUserIds?: string[];
};
export type BlocksGetNotificationsResponse = {
    notifications: Record<string, unknown>[];
    totalNotificationsCount: number;
    unReadNotificationsCount: number;
};
export type BlocksMarkNotificationAsReadRequest = {
    id: string;
};
export type BlocksNotifierPassThroughResponse = Record<string, unknown>;
```

### Shared

```ts
export type BlocksRequestOptions = {
    accessToken?: string;
    auth?: boolean;
    body?: unknown;
    headers?: HeadersInit;
    method?: string;
    query?: Record<string, boolean | number | string | ReadonlyArray<boolean | number | string> | undefined>;
    signal?: AbortSignal;
};
export type BlocksExternalRequestOptions = {
    body?: BodyInit | null;
    headers?: HeadersInit;
    method?: string;
};
```
