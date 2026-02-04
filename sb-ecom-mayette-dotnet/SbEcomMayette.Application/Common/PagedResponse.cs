namespace SbEcomMayette.Application.Common;

public class PagedResponse<T>
{
    public List<T> Content { get; set; } = new();
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public long TotalElements { get; set; }
    public int TotalPages { get; set; }
    public bool IsLastPage { get; set; }
}
