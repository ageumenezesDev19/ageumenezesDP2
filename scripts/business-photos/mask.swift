import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments
let h = VNImageRequestHandler(url: URL(fileURLWithPath: a[1]))
let r = VNGenerateForegroundInstanceMaskRequest()
try h.perform([r])
let o = r.results!.first!
let b = try o.generateScaledMaskForImage(forInstances: o.allInstances, from: h)
let ci = CIImage(cvPixelBuffer: b)
try CIContext().writePNGRepresentation(of: ci, to: URL(fileURLWithPath: a[2]), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
print(ci.extent)
