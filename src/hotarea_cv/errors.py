"""Domain errors with stable CLI exit-code boundaries."""


class ImageReadError(RuntimeError):
    """The input image could not be decoded or processed."""


class OutputWriteError(RuntimeError):
    """The candidate document could not be written atomically."""
