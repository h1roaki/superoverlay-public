# Notifications

Programs on the same PC can show notifications in SuperOverlay. Send one UDP packet with JSON
(UTF-8) to `127.0.0.1`, port `42069`:

```json
{
  "type": 1,
  "title": "Hello",
  "content": "From my program",
  "timeout": 3
}
```

| Field | Type | Default | Meaning |
| --- | --- | --- | --- |
| `type` | number | `1` | Has to be `1`. Other types are ignored. |
| `title` | text | empty | The first line. |
| `content` | text | empty | The text below, up to 7 lines. |
| `timeout` | number | from the settings | Seconds on screen, from 0.5 to 60. |
| `icon` | text | `default` | `default`, `warning`, `error`, the path of a PNG or JPEG file, or base64. |
| `useBase64Icon` | true or false | `false` | Set it to `true` when `icon` is base64. |
| `audioPath` | text | empty | `default`, `warning`, `error`, or the path of an OGG, WAV or MP3 file. Empty is silent. |
| `volume` | number | `0.7` | Volume of the sound, from 0 to 1. |
| `opacity` | number | `1` | Lower is more see-through, such as `0.5`. |

Every field is optional. The whole packet has to fit into 64 KB, so keep base64 icons small.

Programs that send XSOverlay notifications over UDP work without changes.

## Example

PowerShell:

```powershell
$json = '{ "title": "Hello", "content": "From PowerShell", "audioPath": "default" }'
$bytes = [Text.Encoding]::UTF8.GetBytes($json)
[Net.Sockets.UdpClient]::new().Send($bytes, $bytes.Length, "127.0.0.1", 42069)
```

If nothing shows up, check that Accept notifications is on in the settings under Connections.
