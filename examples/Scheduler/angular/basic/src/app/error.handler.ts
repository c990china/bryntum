import { type ErrorHandler, Injectable } from '@angular/core';

// A simple pass-thru error handler

@Injectable()
export class AppErrorHandler implements ErrorHandler {
    handleError(error : unknown) : void {
        throw error;
    }
}
