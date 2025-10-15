export interface IApiError extends Document {
    statusCode: number,
    messaga: string | undefined,
    isOperational: true,
    stack: "",
}
