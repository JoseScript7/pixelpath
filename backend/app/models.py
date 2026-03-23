# VISIONA — AI Model Manager
# Loads and manages DETR (object detection), MiDaS (depth), and Fal.ai (generation).

import os
import io
import json
import httpx
import numpy as np
from PIL import Image

# ── Environment ──
HF_TOKEN = os.environ.get("HF_TOKEN", "")
FAL_KEY = os.environ.get("FAL_KEY", "")
REPLICATE_KEY = os.environ.get("REPLICATE_KEY", "")


class AIModels:
    """Manages all AI model inference — local + remote."""

    def __init__(self):
        self.hf_headers = {"Authorization": f"Bearer {HF_TOKEN}"} if HF_TOKEN else {}
        self.fal_headers = {"Authorization": f"Key {FAL_KEY}", "Content-Type": "application/json"}
        self.client = httpx.AsyncClient(timeout=120.0)
        print(f"[AI] HF Token: {'✓' if HF_TOKEN else '✗'}")
        print(f"[AI] Fal Key: {'✓' if FAL_KEY else '✗'}")

    # ── DETR Object Detection ──

    async def detect_objects(self, image_bytes: bytes) -> list:
        """
        Calls HuggingFace DETR for object detection on the raw image.
        Returns list of {label, score, box}.
        """
        url = "https://api-inference.huggingface.co/models/facebook/detr-resnet-50"

        for attempt in range(5):
            try:
                resp = await self.client.post(
                    url, headers=self.hf_headers, content=image_bytes,
                )
                if resp.status_code in (503, 410):
                    print(f"[AI] DETR model loading (attempt {attempt+1}/5)...")
                    import asyncio
                    await asyncio.sleep(5)
                    continue
                resp.raise_for_status()
                detections = resp.json()
                print(f"[AI] DETR detected {len(detections)} objects")
                return detections
            except Exception as e:
                print(f"[AI] DETR attempt {attempt+1} failed: {e}")
                if attempt == 4:
                    raise

        return []

    # ── MiDaS Depth Estimation ──

    async def estimate_depth(self, image_bytes: bytes) -> dict:
        """
        Calls HuggingFace MiDaS/DPT for depth estimation.
        Returns depth map metadata.
        """
        url = "https://api-inference.huggingface.co/models/Intel/dpt-large"

        try:
            resp = await self.client.post(
                url, headers=self.hf_headers, content=image_bytes,
            )
            if resp.status_code in (503, 410):
                print("[AI] Depth model loading, skipping depth for now")
                return {"status": "model_loading"}

            # DPT returns an image (depth map) — we just confirm it worked
            if resp.status_code == 200:
                print("[AI] Depth estimation complete")
                return {"status": "complete", "size": len(resp.content)}

        except Exception as e:
            print(f"[AI] Depth estimation failed: {e}")

        return {"status": "fallback"}

    # ── Fal.ai SDXL: De-Clutter (empty the room) ──

    async def declutter_room(self, image_url: str, room_type: str = "living room") -> str:
        """
        Calls Fal.ai SDXL img2img to empty the room.
        Returns the URL of the de-cluttered image.
        """
        url = "https://queue.fal.run/fal-ai/fast-sdxl"

        payload = {
            "prompt": (
                f"{room_type} interior, completely empty room, no furniture at all, "
                f"clean bare floor, clean walls, same architecture same windows same doors, "
                f"photorealistic, high quality, natural lighting, interior photography"
            ),
            "negative_prompt": (
                "furniture, sofa, chair, table, bed, desk, lamp, rug, curtains, "
                "decorations, plants, books, pillows, clutter, people, text, watermark"
            ),
            "image_url": image_url,
            "strength": 0.55,
            "num_inference_steps": 25,
            "guidance_scale": 7.5,
            "image_size": "landscape_16_9",
            "enable_safety_checker": False,
        }

        resp = await self.client.post(url, headers=self.fal_headers, json=payload)
        resp.raise_for_status()
        data = resp.json()

        result_url = None
        if "images" in data and len(data["images"]) > 0:
            result_url = data["images"][0].get("url")
        elif "output" in data:
            result_url = data["output"].get("url")

        if not result_url:
            raise ValueError(f"No image URL in Fal.ai response: {json.dumps(data)[:200]}")

        print(f"[AI] De-clutter complete → {result_url}")
        return result_url

    # ── Fal.ai SDXL: Style Generation ──

    async def generate_styled_room(
        self, image_url: str, style_name: str,
        style_prompt: str, time_of_day: str = "afternoon"
    ) -> str:
        """
        Calls Fal.ai SDXL img2img to restyle the room.
        Returns the URL of the styled image.
        """
        url = "https://queue.fal.run/fal-ai/fast-sdxl"

        lighting = {
            "morning": "soft cool morning light through windows",
            "afternoon": "bright warm afternoon sunlight",
            "sunset": "warm golden sunset light, amber tones",
            "night": "cozy warm artificial lighting, ambient glow",
        }.get(time_of_day, "bright warm afternoon sunlight")

        payload = {
            "prompt": f"{style_prompt}, {lighting}, photorealistic interior photography, 8k quality",
            "negative_prompt": "low quality, blurry, distorted, cartoon, anime, text, watermark",
            "image_url": image_url,
            "strength": 0.65,
            "num_inference_steps": 25,
            "guidance_scale": 7.5,
            "image_size": "landscape_16_9",
            "enable_safety_checker": False,
        }

        resp = await self.client.post(url, headers=self.fal_headers, json=payload)
        resp.raise_for_status()
        data = resp.json()

        result_url = None
        if "images" in data and len(data["images"]) > 0:
            result_url = data["images"][0].get("url")
        elif "output" in data:
            result_url = data["output"].get("url")

        if not result_url:
            raise ValueError(f"No image URL in Fal.ai style response")

        print(f"[AI] Style '{style_name}' → {result_url}")
        return result_url


# ── Singleton ──
ai_models = AIModels()
