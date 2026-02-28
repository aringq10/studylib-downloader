# StudyLib document link downloader
---
This script fetches the html document provided as the 1st arg
and searches for an <iframe> element with a src attribute
starting with '/viewer_next/web/study?'. It then extracts the url
of the document from this src attribute and optionally downloads
it to a filename given as the 2nd arg.

