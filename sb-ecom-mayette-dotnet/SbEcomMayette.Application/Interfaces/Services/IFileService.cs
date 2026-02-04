namespace SbEcomMayette.Application.Interfaces.Services;

public interface IFileService
{
    Task<string> UploadImageAsync(string path, Stream imageStream, string fileName);
    Task DeleteImageAsync(string imageName);
}
