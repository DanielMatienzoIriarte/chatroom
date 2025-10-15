class UserStatusStore {
    private static instance: UserStatusStore;
    private userStatus: Record<string, boolean>;

    constructor() {
        this.userStatus = {};
    }

    public static getInstance(): UserStatusStore {
        if (!UserStatusStore.instance) {
            UserStatusStore.instance = new UserStatusStore();
        }

        return UserStatusStore.instance;
    }

    setUserStatus(userId: string, status: boolean) {
        this.userStatus[userId] = status;
    }

    isUserOnline(userId: string): boolean {
        return !!this.userStatus[userId];
    }
}

export default UserStatusStore;
