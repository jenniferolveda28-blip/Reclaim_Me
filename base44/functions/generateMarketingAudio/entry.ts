import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }
        if (user.role !== 'admin') {
            return Response.json({ error: 'Forbidden — admin only' }, { status: 403 });
        }

        const { type } = await req.json();
        const elevenlabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');

        if (!elevenlabsApiKey) {
            return Response.json({ 
                error: 'ELEVENLABS_API_KEY not configured. Please add your ElevenLabs API key in the dashboard settings.',
                success: false 
            }, { status: 500 });
        }

        let script = '';
        
        if (type === 'intro') {
            script = `Reclaim Me is a personal authentication system designed to help you access and recover your online life, with DNA-based identity intended to serve as your key.

Picture this. Instead of a password you have to remember, or a code someone can read off your screen, your own biology becomes the key. Not a fingerprint. Not a face scan. DNA markers from a sample you provide once, bound to a wearable token you carry.

That token generates a new six-digit code every two seconds, and behind it the system rotates keys, routes, and encryption layers continuously, so a credential captured in transit has a very short life.

This is Reclaim Me. It is built for one person at a time. You, and the accounts you already own.

Over the next few minutes, we'll walk through how the three layers work together, what exists today, and what is still ahead.`;

        } else if (type === 'deepdive') {
            script = `Welcome to this deep dive on Reclaim Me. We're facing an access problem, not a corporate security problem. Passwords leak, recovery flows fail, and the accounts people depend on can lock them out of their own life.

Our first layer: HelixVerify, a DNA-based wearable identity anchor with hardware-backed rotation and liveness. A biological sample is converted into a one-way cryptographic hash, so the raw genetic material is never stored. The intent is to make a genetic signature impractical to copy, guess, or hand over. That is design intent, and it is still pending validation.

Second layer: CipherPass, the access layer. One token replaces hundreds of passwords and connects to the accounts you already use, with routing that adapts in real time.

Third layer: Dynamic Scrambler, a moving-target defense. Every few seconds the system reorganizes its internal structure. Keys, data paths, and encryption layers shift continuously, so a stolen credential has a short window before it stops working.

Around all of it, monitoring watches your own activity, flags anything that looks unlike you, and walks you through recovery when something goes wrong.

For an individual, this is one device that opens and restores the digital life you already have. For partners building with us, the software layer is ready for scientific validation today.

This isn't better corporate security. It's a different way to prove that you are you.`;
        }

        // Generate audio with ElevenLabs
        const voiceId = '21m00Tcm4TlvDq8ikWAM'; // Default voice (Rachel)
        
        const audioResponse = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: 'POST',
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': elevenlabsApiKey
            },
            body: JSON.stringify({
                text: script,
                model_id: 'eleven_monolingual_v1',
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.75
                }
            })
        });

        if (!audioResponse.ok) {
            const errorData = await audioResponse.text();
            throw new Error(`ElevenLabs API error: ${errorData}`);
        }

        const audioBlob = await audioResponse.blob();
        const file = new File([audioBlob], `podcast-${type}-${Date.now()}.mp3`, { type: 'audio/mpeg' });
        const { file_url } = await base44.asServiceRole.integrations.Core.UploadFile({ file });

        return Response.json({
            success: true,
            file_url
        });

    } catch (error) {
        return Response.json({ 
            error: error.message,
            success: false 
        }, { status: 500 });
    }
});