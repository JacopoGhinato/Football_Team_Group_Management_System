const ERRORS_MAPPER = {
    e1: 401,
    e2: 403,
    e3: 404,
    e4: 500,
    e5: 400

}

const DEFAULT_ERROR = {
    status: 500,
    body:   {
        description: `An internal error ocurred. Contact the administrator.`
    }
}

export function convertToHttpError(error){
    const status = ERRORS_MAPPER[error.code]

    return status ? 
        {
            status : status,
            body:   {
                description: error.error
            }
        }
        :DEFAULT_ERROR
}