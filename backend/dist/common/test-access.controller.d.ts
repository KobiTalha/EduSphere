export declare class TestAccessController {
    getProfile(user: any): {
        message: string;
        user: any;
    };
    adminOnly(): {
        message: string;
    };
    instructorOnly(): {
        message: string;
    };
    studentOnly(): {
        message: string;
    };
    taOnly(): {
        message: string;
    };
}
