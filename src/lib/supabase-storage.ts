import "server-only";

import { randomBytes } from "node:crypto";
import {
  createClient,
  type SupabaseClient,
} from "@supabase/supabase-js";

export const UPLOAD_URL_EXPIRATION_SECONDS = 300;
export const DOWNLOAD_URL_EXPIRATION_SECONDS = 120;

export class SupabaseStorageConfigurationError extends Error {}
export class SupabaseStorageOperationError extends Error {
  public readonly code?: string;

  constructor(
    message: string,
    code?: string,
  ) {
    super(message);
    this.code = code;
  }
}

type StorageConfiguration = {
  url: string;
  serviceRoleKey: string;
  bucketName: string;
};

type StorageBucketConfiguration = {
  bucketName: string;
  isPrivate: true;
  fileSizeLimit: number | null;
  allowedMimeTypes: string[] | null;
};

type SignedUploadResult = {
  signedUrl: string;
  token: string;
  objectPath: string;
  expiresAt: Date;
};

type SignedDownloadResult = {
  signedUrl: string;
  expiresAt: Date;
};

type StorageObjectMetadata = {
  size: number | null;
  contentType: string | null;
  lastModified: Date | null;
};

const SAFE_PATH_SEGMENT = /^[A-Za-z0-9_-]{1,128}$/;

const globalForSupabaseStorage = globalThis as unknown as {
  supabaseStorageClient?: SupabaseClient;
};

function getRequiredEnvironmentVariable(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new SupabaseStorageConfigurationError(
      `${name} is not configured.`,
    );
  }

  return value;
}

function parseSupabaseUrl(rawUrl: string) {
  let url: URL;

  try {
    url = new URL(rawUrl);
  } catch {
    throw new SupabaseStorageConfigurationError(
      "SUPABASE_URL is invalid.",
    );
  }

  const isLocalDevelopment =
    process.env.NODE_ENV === "development" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1");

  if (
    (url.protocol !== "https:" &&
      !(url.protocol === "http:" && isLocalDevelopment)) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  ) {
    throw new SupabaseStorageConfigurationError(
      "SUPABASE_URL is invalid.",
    );
  }

  return url.toString().replace(/\/$/, "");
}

function getStorageConfiguration(): StorageConfiguration {
  const url = parseSupabaseUrl(
    getRequiredEnvironmentVariable("SUPABASE_URL"),
  );
  const serviceRoleKey = getRequiredEnvironmentVariable(
    "SUPABASE_SERVICE_ROLE_KEY",
  );
  const bucketName = getRequiredEnvironmentVariable(
    "SUPABASE_STORAGE_BUCKET",
  );

  if (
    serviceRoleKey.length < 20 ||
    !SAFE_PATH_SEGMENT.test(bucketName)
  ) {
    throw new SupabaseStorageConfigurationError(
      "Supabase Storage configuration is invalid.",
    );
  }

  return {
    url,
    serviceRoleKey,
    bucketName,
  };
}

function getStorageErrorCode(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return undefined;
}

function throwStorageOperationError(
  message: string,
  error: unknown,
): never {
  throw new SupabaseStorageOperationError(
    message,
    getStorageErrorCode(error),
  );
}

function assertPathSegment(segment: string, fieldName: string) {
  if (!SAFE_PATH_SEGMENT.test(segment)) {
    throw new SupabaseStorageConfigurationError(
      `${fieldName} is invalid.`,
    );
  }
}

function assertDocumentStorageObjectPath(objectPath: string) {
  const segments = objectPath.split("/");

  if (
    segments.length !== 5 ||
    segments[0] !== "organizations" ||
    segments[2] !== "documents"
  ) {
    throw new SupabaseStorageConfigurationError(
      "Storage object path is invalid.",
    );
  }

  assertPathSegment(segments[1], "Organization ID");
  assertPathSegment(segments[3], "Document ID");
  assertPathSegment(segments[4], "Random object key");
}

function assertExpirationSeconds(
  expiresIn: number,
  maximumSeconds: number,
) {
  if (
    !Number.isInteger(expiresIn) ||
    expiresIn <= 0 ||
    expiresIn > maximumSeconds
  ) {
    throw new SupabaseStorageConfigurationError(
      "Signed URL expiration is invalid.",
    );
  }
}

function getJwtExpiration(token: string) {
  const encodedPayload = token.split(".")[1];

  if (!encodedPayload) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as { exp?: unknown };

    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

export function getSupabaseStorageClient() {
  if (globalForSupabaseStorage.supabaseStorageClient) {
    return globalForSupabaseStorage.supabaseStorageClient;
  }

  const configuration = getStorageConfiguration();
  const client = createClient(
    configuration.url,
    configuration.serviceRoleKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );

  globalForSupabaseStorage.supabaseStorageClient = client;
  return client;
}

export function getSupabaseStorageBucket() {
  const configuration = getStorageConfiguration();
  return getSupabaseStorageClient().storage.from(
    configuration.bucketName,
  );
}

export async function verifySupabaseStorageConfiguration(): Promise<
  StorageBucketConfiguration
> {
  const configuration = getStorageConfiguration();
  const { data, error } =
    await getSupabaseStorageClient().storage.getBucket(
      configuration.bucketName,
    );

  if (error) {
    throwStorageOperationError(
      "Could not verify the configured storage bucket.",
      error,
    );
  }

  if (
    data.public !== false ||
    data.name !== configuration.bucketName
  ) {
    throw new SupabaseStorageConfigurationError(
      "The configured storage bucket could not be verified.",
    );
  }

  return {
    bucketName: data.name,
    isPrivate: true,
    fileSizeLimit: data.file_size_limit ?? null,
    allowedMimeTypes: data.allowed_mime_types ?? null,
  };
}

export function createDocumentStorageObjectPath(
  organizationId: string,
  documentId: string,
) {
  assertPathSegment(organizationId, "Organization ID");
  assertPathSegment(documentId, "Document ID");

  const randomObjectKey = randomBytes(24).toString("base64url");
  return `organizations/${organizationId}/documents/${documentId}/${randomObjectKey}`;
}

export async function createSignedUploadUrl(
  objectPath: string,
): Promise<SignedUploadResult> {
  assertDocumentStorageObjectPath(objectPath);

  const { data, error } = await getSupabaseStorageBucket()
    .createSignedUploadUrl(objectPath, { upsert: false });

  if (error) {
    throwStorageOperationError(
      "Could not create a signed upload URL.",
      error,
    );
  }

  const expirationSeconds = getJwtExpiration(data.token);
  const now = Date.now();

  if (
    expirationSeconds === null ||
    expirationSeconds * 1000 <= now ||
    expirationSeconds * 1000 >
      now + UPLOAD_URL_EXPIRATION_SECONDS * 1000
  ) {
    throw new SupabaseStorageConfigurationError(
      "The signed upload URL exceeds the maximum upload lifetime.",
    );
  }

  return {
    signedUrl: data.signedUrl,
    token: data.token,
    objectPath: data.path,
    expiresAt: new Date(expirationSeconds * 1000),
  };
}

export async function createSignedDownloadUrl(
  objectPath: string,
  expiresIn = DOWNLOAD_URL_EXPIRATION_SECONDS,
): Promise<SignedDownloadResult> {
  assertDocumentStorageObjectPath(objectPath);
  assertExpirationSeconds(
    expiresIn,
    DOWNLOAD_URL_EXPIRATION_SECONDS,
  );

  const { data, error } = await getSupabaseStorageBucket()
    .createSignedUrl(objectPath, expiresIn, {
      download: true,
    });

  if (error) {
    throwStorageOperationError(
      "Could not create a signed download URL.",
      error,
    );
  }

  return {
    signedUrl: data.signedUrl,
    expiresAt: new Date(Date.now() + expiresIn * 1000),
  };
}

export async function deleteStorageObjects(objectPaths: string[]) {
  if (objectPaths.length === 0 || objectPaths.length > 100) {
    throw new SupabaseStorageConfigurationError(
      "Storage object paths are invalid.",
    );
  }

  objectPaths.forEach(assertDocumentStorageObjectPath);

  const { error } = await getSupabaseStorageBucket().remove([
    ...objectPaths,
  ]);

  if (error) {
    throwStorageOperationError(
      "Could not delete the storage object.",
      error,
    );
  }
}

export async function deleteStorageObject(objectPath: string) {
  await deleteStorageObjects([objectPath]);
}

export async function getStorageObjectMetadata(
  objectPath: string,
): Promise<StorageObjectMetadata> {
  assertDocumentStorageObjectPath(objectPath);

  const { data, error } = await getSupabaseStorageBucket().info(
    objectPath,
  );

  if (error) {
    throwStorageOperationError(
      "Could not read storage object metadata.",
      error,
    );
  }

  return {
    size: data.size ?? null,
    contentType: data.contentType ?? null,
    lastModified: data.lastModified
      ? new Date(data.lastModified)
      : null,
  };
}
