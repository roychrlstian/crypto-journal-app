const decorator = (..._args: unknown[]) => (..._decoratorArgs: unknown[]) => undefined;

export const ApiBearerAuth = decorator;
export const ApiCreatedResponse = decorator;
export const ApiOkResponse = decorator;
export const ApiOperation = decorator;
export const ApiProperty = decorator;
export const ApiPropertyOptional = decorator;
export const ApiResponse = decorator;
export const ApiTags = decorator;
