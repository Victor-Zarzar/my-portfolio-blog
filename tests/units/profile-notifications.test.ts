import { beforeEach, describe, expect, it, mock } from "bun:test";

const safeSpy = mock(async (_input: unknown) => {
  null;
});
const getSessionSpy = mock(
  async (): Promise<unknown> => ({
    user: { id: "admin", email: "admin@example.com", image: null },
  }),
);
const updateUserSpy = mock(async (_input: unknown) => {
  null;
});

mock.module("next/headers", () => ({ headers: async () => new Headers() }));
mock.module("next/cache", () => ({
  revalidatePath: () => {
    null;
  },
}));
mock.module("@/lib/auth/auth", () => ({
  auth: { api: { getSession: getSessionSpy, updateUser: updateUserSpy } },
}));
mock.module("@/lib/cloudinary/upload-avatar", () => ({
  uploadAvatar: async () => ({ url: "avatar.png" }),
  deleteAvatar: async () => {
    null;
  },
}));
mock.module("@/lib/notifications/safe-notification", () => ({
  safeNotification: safeSpy,
}));

const { updateProfileAction } = await import(
  "@/app/features/profile/update-profile"
);

function profileData() {
  const formData = new FormData();
  formData.set("name", "Victor");
  formData.set("email", "admin@example.com");
  return formData;
}

describe("updateProfileAction notification", () => {
  beforeEach(() => {
    safeSpy.mockClear();
  });

  it("notifies when the profile is updated", async () => {
    await updateProfileAction(profileData());

    expect(safeSpy).toHaveBeenCalledWith({
      userId: "admin",
      type: "account.profile_updated",
      severity: "success",
    });
  });

  it("does not notify when the user is not authenticated", async () => {
    getSessionSpy.mockImplementationOnce(async () => null);

    await expect(updateProfileAction(profileData())).rejects.toThrow();
    expect(safeSpy).not.toHaveBeenCalled();
  });

  it("does not notify when the update fails", async () => {
    updateUserSpy.mockImplementationOnce(async () => {
      throw new Error("update failed");
    });

    await expect(updateProfileAction(profileData())).rejects.toThrow();
    expect(safeSpy).not.toHaveBeenCalled();
  });
});
