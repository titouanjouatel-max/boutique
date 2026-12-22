import * as React from "react";
import { cn } from "@/lib/utils";

const Image = React.forwardRef(({ className, alt = "", ...props }, ref) => (
  <img
    ref={ref}
    alt={alt}
    loading="lazy"
    referrerPolicy="no-referrer"
    className={cn("object-cover", className)}
    {...props}
  />
));
Image.displayName = "Image";

export { Image };
