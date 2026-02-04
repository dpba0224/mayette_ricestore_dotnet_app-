namespace SbEcomMayette.Application.Common.Exceptions;

public class ResourceNotFoundException : Exception
{
    public string ResourceName { get; }
    public string FieldName { get; }
    public object FieldValue { get; }

    public ResourceNotFoundException(string resourceName, string fieldName, object fieldValue)
        : base($"{resourceName} not found with {fieldName}: {fieldValue}")
    {
        ResourceName = resourceName;
        FieldName = fieldName;
        FieldValue = fieldValue;
    }
}
