import sys
import json
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound

def get_transcript(video_id):
    try:
        # Fetch transcript
        # list() gives us available transcripts
        ytt_api = YouTubeTranscriptApi()
        transcript_list = ytt_api.list(video_id)
        
        # Try to get manually created transcript first, then generated
        # We can also filter by language if needed, but for v0 let's get the first available or English
        # The user wants "multi-language when available (e.g., select language from a dropdown)"
        # For v0, let's return the list of available languages AND the default transcript (or English).
        
        # Actually, the requirement says: "Handle multi-language when available (e.g., select language from a dropdown)."
        # So maybe we should just return the list of languages first?
        # Or return the default one and the list of others.
        
        # Let's return the transcript content for the default language, and a list of available languages.
        
        # For simplicity in v0, let's just try to get English or the first one.
        # But to support the dropdown, we need to know available languages.
        
        # Let's structure the output:
        # {
        #   "transcript": [ { "text": "...", "start": 0.0, "duration": 1.0 } ],
        #   "language": "en",
        #   "available_languages": [ { "code": "en", "name": "English" } ]
        # }
        
        # If the user provides a language code in arguments, we try to fetch that.
        
        target_lang = sys.argv[2] if len(sys.argv) > 2 else None
        
        if target_lang:
            transcript = transcript_list.find_transcript([target_lang])
        else:
            # Find generated or manual, prefer manual
            # iterate and pick first?
            # transcript_list is iterable
            transcript = None
            for t in transcript_list:
                transcript = t
                break
                
        if not transcript:
             return {"error": "No transcript found"}

        fetched_transcript = [vars(snippet) for snippet in transcript.fetch()]
        
        available_languages = [
            {"code": t.language_code, "name": t.language, "is_generated": t.is_generated} 
            for t in transcript_list
        ]
        
        return {
            "transcript": fetched_transcript,
            "language": transcript.language_code,
            "available_languages": available_languages
        }

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Video ID required"}))
        sys.exit(1)

    video_url_or_id = sys.argv[1]
    
    # Extract ID from URL if needed (simple check)
    if "youtube.com" in video_url_or_id or "youtu.be" in video_url_or_id:
        # This is a bit hacky, better to use a library or regex, but for now let's rely on the ID being passed 
        # OR assume the caller extracts it. 
        # Actually, let's try to extract it simply.
        import re
        # Simple regex for video ID
        match = re.search(r"(?:v=|\/)([0-9A-Za-z_-]{11}).*", video_url_or_id)
        if match:
            video_id = match.group(1)
        else:
            video_id = video_url_or_id # Assume it's an ID
    else:
        video_id = video_url_or_id

    result = get_transcript(video_id)
    print(json.dumps(result))
