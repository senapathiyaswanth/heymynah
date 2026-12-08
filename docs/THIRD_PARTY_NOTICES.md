# Third-Party Notices

HeyMynah includes code derived from third-party open-source software. The
licenses below require their copyright and permission notices to be preserved
in all copies or substantial portions of the software.

---

## Upstream voice-studio codebase (MIT)

```
MIT License

Copyright (c) 2026 Voicebox Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

Vendored model code under `backend/vendor/` and Python/JavaScript
dependencies retain their own licenses as declared in their respective
packages.

---

## AI models

HeyMynah doesn't ship model weights. The engine downloads them from Hugging Face the first time
each model is used, and each keeps its own license. Check it before using generated audio commercially.

| Model | License | Notes |
| --- | --- | --- |
| Qwen3-TTS (Base, CustomVoice, VoiceDesign), Qwen3 0.6B–4B | Apache-2.0 | |
| LuxTTS | Apache-2.0 | |
| Chatterbox, Chatterbox Turbo (Resemble AI) | MIT | |
| Kokoro 82M | Apache-2.0 | |
| Whisper (OpenAI) | Apache-2.0 (the `openai/whisper-*` weights HeyMynah downloads) | The original Whisper source code is MIT; HeyMynah does not use it |
| HumeAI TADA 1B / 3B | Llama 3.2 Community License | Built with Llama. Use is subject to Meta's Acceptable Use Policy. |
| OmniVoice | Non-commercial | Weights may not be used commercially. |
