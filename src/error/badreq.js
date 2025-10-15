import CustomAPIError from "./customApi.js";

class BadRequestError extends CustomAPIError{
    constructor(message){
        super(message, 400)
        // this.statusCode = 400
    }
}

export default BadRequestError