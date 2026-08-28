export interface ErrorResponse<T = unknown> {
    ok: false;
    message: string;
    data?: T;
}

export class ApiError<T = unknown> extends Error {
    constructor(
        public readonly code: number,
        public readonly message: string,
        public readonly data?: T
    ) {
        super(message);
    }

    public toResponse(): ErrorResponse<T> {
        return {
            ok: false,
            message: this.message,
            data: this.data,
        };
    }
}