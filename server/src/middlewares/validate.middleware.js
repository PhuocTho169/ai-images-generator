
import { AppError, ValidationError } from "../errors/index.js"

export const validate = (schemas) => {
  return async (req, res, next) => {
    const errors = []

    for (const [source, schema] of Object.entries(schemas)) {
      const { error, value } = schema.validate(req[source], {
        abortEarly: false,
        stripUnknown: true,
      })

      if (error) {
        errors.push(
          ...error.details.map((d) => ({
            field: `${source}.${d.path.join(".")}`,
            message: d.message,
          }))
        )
      } else {
        // @ts-ignore
        req[source] = value
      }
    }

    if (errors.length > 0) {
      return next(new ValidationError("Invalid Data", errors))
    }

    next()
  }
}












