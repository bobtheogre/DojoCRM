import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export interface ValidationSchema {
  body?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
  query?: Joi.ObjectSchema;
}

export const validate = (schema: ValidationSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];

    // Validate request body
    if (schema.body) {
      const { error } = schema.body.validate(req.body);
      if (error) {
        errors.push(`Body: ${error.details.map(detail => detail.message).join(', ')}`);
      }
    }

    // Validate request parameters
    if (schema.params) {
      const { error } = schema.params.validate(req.params);
      if (error) {
        errors.push(`Params: ${error.details.map(detail => detail.message).join(', ')}`);
      }
    }

    // Validate query parameters
    if (schema.query) {
      const { error } = schema.query.validate(req.query);
      if (error) {
        errors.push(`Query: ${error.details.map(detail => detail.message).join(', ')}`);
      }
    }

    if (errors.length > 0) {
      res.status(400).json({
        error: 'Validation failed',
        details: errors,
      });
      return;
    }

    next();
  };
};

// Common validation schemas
export const schemas = {
  id: Joi.string().uuid().required(),
  slug: Joi.string().min(1).max(100).pattern(/^[a-z0-9-]+$/).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(100).required(),
  organizationId: Joi.string().uuid().required(),
  
  // User authentication schemas
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(100).required(),
    firstName: Joi.string().min(1).max(100).required(),
    lastName: Joi.string().min(1).max(100).required(),
    schoolName: Joi.string().min(1).max(100).optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
  
  // Pagination
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),

  // Knowledge Base
  createPage: Joi.object({
    title: Joi.string().min(1).max(200).required(),
    slug: Joi.string().min(1).max(100).pattern(/^[a-z0-9-]+$/).required(),
    content: Joi.string().required(),
    category: Joi.string().max(100).optional(),
    tags: Joi.array().items(Joi.string().max(50)).default([]),
    isPublished: Joi.boolean().default(false),
    metaDescription: Joi.string().max(300).optional(),
  }),

  updatePage: Joi.object({
    title: Joi.string().min(1).max(200).optional(),
    slug: Joi.string().min(1).max(100).pattern(/^[a-z0-9-]+$/).optional(),
    content: Joi.string().optional(),
    category: Joi.string().max(100).optional(),
    tags: Joi.array().items(Joi.string().max(50)).optional(),
    isPublished: Joi.boolean().optional(),
    metaDescription: Joi.string().max(300).optional(),
  }),
};

// Export validate function for convenience
export const validateRequest = validate;