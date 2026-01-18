export const errors = {
    NOT_FOUND: notFound,
    NOT_AUTHORIZED: notAuthorized,
    FORBIDDEN: forbidden,
    GENERAL_ERROR: general_error,
    BAD_REQUEST: bad_request
}

export default errors



function notAuthorized() {
    return {
        code: "e1",
        error: `is not authorize`
    }
}

function forbidden(){
    return{
        code : "e2",
        error: `You are not the owner of this`
    }
}

function notFound(id) {
    return {
        code: "e3",
        error: `${id} not found`
    }
}

function general_error(){
    return{
        code: "e4",
        error: `An error occurred`
    }
}

function bad_request(){
    return{
        code: "e5",
        error: `Request is not correct`
    }
}