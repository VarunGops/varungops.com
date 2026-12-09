// A mask of the people in a photo (white = person), from Apple's Vision person segmentation, at the photo's size.
// usage: swift personmask.swift <in.jpg> <out_mask.png>
import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
let url = URL(fileURLWithPath: args[1])
guard let ci = CIImage(contentsOf: url) else { fatalError("cannot read \(args[1])") }
let req = VNGeneratePersonSegmentationRequest()
req.qualityLevel = .accurate
req.outputPixelFormat = kCVPixelFormatType_OneComponent8
try VNImageRequestHandler(ciImage: ci, options: [:]).perform([req])
guard let buf = req.results?.first?.pixelBuffer else { fatalError("no person found") }
var mask = CIImage(cvPixelBuffer: buf)
mask = mask.transformed(by: CGAffineTransform(scaleX: ci.extent.width / mask.extent.width, y: ci.extent.height / mask.extent.height))
let ctx = CIContext()
guard let cg = ctx.createCGImage(mask, from: ci.extent) else { fatalError("render failed") }
let rep = NSBitmapImageRep(cgImage: cg)
try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: args[2]))
print("mask \(Int(ci.extent.width))x\(Int(ci.extent.height))")
