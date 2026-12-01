export type PublishCatalogoSieInput = {
  fileName: string;
  bytes: Buffer;
  actorUserId: string;
  expectedRevision?: number | null;
};
