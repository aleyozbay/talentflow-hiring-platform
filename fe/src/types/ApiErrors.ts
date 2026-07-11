export class ApiError extends Error {
    public status: number;
    public data: any;

    constructor(message: string, status: number, data?: any) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
        // Set prototype explicitly for correct instanceof checks in TypeScript if targeting ES5
        Object.setPrototypeOf(this, ApiError.prototype);
    }
}

export class NetworkError extends Error {
    constructor(message: string = "Network connection failed") {
        super(message);
        this.name = "NetworkError";
        Object.setPrototypeOf(this, NetworkError.prototype);
    }
}

export class AuthError extends Error {
    constructor(message: string = "Authentication failed") {
        super(message);
        this.name = "AuthError";
        Object.setPrototypeOf(this, AuthError.prototype);
    }
}

export class TimeoutError extends Error {
    constructor(message: string = "Request timed out") {
        super(message);
        this.name = "TimeoutError";
        Object.setPrototypeOf(this, TimeoutError.prototype);
    }
}
