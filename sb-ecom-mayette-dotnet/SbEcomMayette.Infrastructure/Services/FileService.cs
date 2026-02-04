using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.Infrastructure.Services;

public class FileService : IFileService
{
    public async Task<string> UploadImageAsync(string path, Stream imageStream, string fileName)
    {
        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), path);

        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        var uniqueFileName = $"{Guid.NewGuid()}_{fileName}";
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        using (var fileStream = new FileStream(filePath, FileMode.Create))
        {
            await imageStream.CopyToAsync(fileStream);
        }

        return uniqueFileName;
    }

    public Task DeleteImageAsync(string imageName)
    {
        var filePath = Path.Combine(Directory.GetCurrentDirectory(), "images", imageName);

        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }

        return Task.CompletedTask;
    }
}
