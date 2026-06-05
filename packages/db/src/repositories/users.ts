export interface UserRecord {
  readonly id: string;
  readonly email: string;
  readonly displayName: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface UserDelegate {
  findUnique(args: {
    readonly where: { readonly id?: string; readonly email?: string };
  }): Promise<UserRecord | null>;
  create(args: {
    readonly data: { readonly email: string; readonly displayName?: string | null };
  }): Promise<UserRecord>;
}

export interface UserRepository {
  findById(id: string): Promise<UserRecord | null>;
  findByEmail(email: string): Promise<UserRecord | null>;
  create(input: { readonly email: string; readonly displayName?: string | null }): Promise<UserRecord>;
}

export function createUserRepository(delegate: UserDelegate): UserRepository {
  return {
    findById(id) {
      return delegate.findUnique({ where: { id } });
    },
    findByEmail(email) {
      return delegate.findUnique({ where: { email } });
    },
    create(input) {
      return delegate.create({ data: input });
    },
  };
}
