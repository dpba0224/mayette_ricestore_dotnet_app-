using System.Net;
using System.Text.Json;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.Common.Exceptions;

namespace SbEcomMayette.API.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private readonly IHostEnvironment _env;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger, IHostEnvironment env)
    {
        _next = next;
        _logger = logger;
        _env = env;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        _logger.LogError(exception, "An error occurred: {Message}", exception.Message);

        var response = context.Response;
        response.ContentType = "application/json";

        var (statusCode, message) = exception switch
        {
            ResourceNotFoundException notFoundEx => (HttpStatusCode.NotFound, notFoundEx.Message),
            ApiException apiEx => (HttpStatusCode.BadRequest, apiEx.Message),
            UnauthorizedAccessException => (HttpStatusCode.Unauthorized, "Unauthorized access"),
            _ => (HttpStatusCode.InternalServerError, _env.IsDevelopment()
                ? $"{exception.Message} | {exception.InnerException?.Message}"
                : "An unexpected error occurred")
        };

        response.StatusCode = (int)statusCode;

        var result = JsonSerializer.Serialize(ApiResponse.Fail(message), new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await response.WriteAsync(result);
    }
}
