// Person matte for a talking-head take, on-device (Apple Vision person segmentation; nothing leaves the machine).
// Writes one 8-bit grayscale PNG per frame (white = person) at the source size. make-matte.sh turns them into an
// alpha video so graphics can sit *behind* the speaker (between the wall and him).
// Build: swiftc -O tools/matte.swift -o tools/matte    Run: tools/matte <in.mp4> <outdir>
import AVFoundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count == 3 else { print("usage: matte <in.mp4> <outdir>"); exit(2) }
let out = URL(fileURLWithPath: args[2], isDirectory: true)
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
guard let track = asset.tracks(withMediaType: .video).first else { print("no video track"); exit(1) }
let reader = try AVAssetReader(asset: asset)
let output = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
reader.add(output)
reader.startReading()

// One request reused across frames: Vision smooths the mask over time when the same request sees consecutive frames.
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
let ctx = CIContext()
let gray = CGColorSpaceCreateDeviceGray()
var n = 0
while let sample = output.copyNextSampleBuffer() {
  guard let px = CMSampleBufferGetImageBuffer(sample) else { continue }
  let w = CVPixelBufferGetWidth(px), h = CVPixelBufferGetHeight(px)
  try VNImageRequestHandler(cvPixelBuffer: px, options: [:]).perform([request])
  guard let mask = request.results?.first?.pixelBuffer else { print("no mask at frame \(n)"); exit(1) }
  let m = CIImage(cvPixelBuffer: mask)
  let scaled = m.transformed(by: CGAffineTransform(scaleX: CGFloat(w) / m.extent.width, y: CGFloat(h) / m.extent.height))
  guard let cg = ctx.createCGImage(scaled, from: CGRect(x: 0, y: 0, width: w, height: h), format: .L8, colorSpace: gray) else { exit(1) }
  n += 1
  let url = out.appendingPathComponent(String(format: "%05d.png", n))
  guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { exit(1) }
  CGImageDestinationAddImage(dest, cg, nil)
  CGImageDestinationFinalize(dest)
  if n % 250 == 0 { print("\(n) frames") }
}
if reader.status != .completed { print("reader failed: \(String(describing: reader.error))"); exit(1) }
print("done: \(n) masks in \(out.path)")
