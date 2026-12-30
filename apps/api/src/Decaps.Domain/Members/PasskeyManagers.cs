namespace Decaps.Domain.Members;

public static class PasskeyManagers
{
    private static readonly Dictionary<Guid, PasskeyManager> ByMark = new()
    {
        [new Guid("fbfc3007-154e-4ecc-8c0b-6e020557d7bd")] = PasskeyManager.ICloudKeychain,
        [new Guid("dd4ec289-e01d-41c9-bb89-70fa845d4bf2")] = PasskeyManager.ICloudKeychain,
        [new Guid("ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4")] = PasskeyManager.GooglePasswordManager,
        [new Guid("adce0002-35bc-c60a-648b-0b25f1f05503")] = PasskeyManager.ChromeOnMac,
        [new Guid("08987058-cadc-4b81-b6e1-30de50dcbe96")] = PasskeyManager.WindowsHello,
        [new Guid("9ddd1817-af5a-4672-a2b9-3e3dd95000a9")] = PasskeyManager.WindowsHello,
        [new Guid("6028b017-b1d4-4c02-b4b3-afcdafc96bb2")] = PasskeyManager.WindowsHello,
        [new Guid("771b48fd-d3d4-4f74-9232-fc157ab0507a")] = PasskeyManager.MicrosoftPasswordManager,
        [new Guid("bada5566-a7aa-401f-bd96-45619a55120d")] = PasskeyManager.OnePassword,
        [new Guid("d548826e-79b4-db40-a3d8-11116f7e8349")] = PasskeyManager.Bitwarden,
        [new Guid("531126d6-e717-415c-9320-3d9aa6981239")] = PasskeyManager.Dashlane,
        [new Guid("53414d53-554e-4700-0000-000000000000")] = PasskeyManager.SamsungPass,
        [new Guid("50726f74-6f6e-5061-7373-50726f746f6e")] = PasskeyManager.ProtonPass,
        [new Guid("fdb141b2-5d84-443e-8a35-4698c205a502")] = PasskeyManager.KeePassXc,
    };

    public static PasskeyManager? Named(Guid mark) => ByMark.TryGetValue(mark, out var manager) ? manager : null;
}
