import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  /** Google account id (OIDC `sub`), stable even if the email changes. */
  googleSub?: string;
  email: string;
  name?: string;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
