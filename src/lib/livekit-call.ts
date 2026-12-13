/**
 * Browser side of a LiveKit call: joins the call's room, sends this person's
 * camera and microphone, and hands back the other person's audio and video
 * as one MediaStream (the call screen plays it like a direct call's stream).
 * livekit-client is loaded only when a call starts.
 */

export type LiveKitCallState = "live" | "reconnecting" | "peer-left" | "lost";

export interface LiveKitCall {
  leave: () => void;
}

export async function joinLiveKitCall(opts: {
  url: string;
  token: string;
  media: MediaStream;
  onRemoteStream: (stream: MediaStream | null) => void;
  onState: (state: LiveKitCallState) => void;
}): Promise<LiveKitCall> {
  const { Room, RoomEvent, Track } = await import("livekit-client");
  const room = new Room({ adaptiveStream: true, dynacast: true });
  let left = false;
  const remote = new Map<string, MediaStreamTrack>();
  const publish = () =>
    opts.onRemoteStream(remote.size ? new MediaStream([...remote.values()]) : null);

  room
    .on(RoomEvent.TrackSubscribed, (track) => {
      remote.set(track.sid ?? track.mediaStreamTrack.id, track.mediaStreamTrack);
      publish();
      opts.onState("live");
    })
    .on(RoomEvent.TrackUnsubscribed, (track) => {
      remote.delete(track.sid ?? track.mediaStreamTrack.id);
      publish();
    })
    .on(RoomEvent.ParticipantDisconnected, () => {
      remote.clear();
      publish();
      if (!left) opts.onState("peer-left");
    })
    .on(RoomEvent.Reconnecting, () => {
      if (!left) opts.onState("reconnecting");
    })
    .on(RoomEvent.Reconnected, () => {
      if (!left && remote.size) opts.onState("live");
    })
    .on(RoomEvent.Disconnected, () => {
      if (!left) opts.onState("lost");
    });

  const leave = () => {
    left = true;
    void room.disconnect();
  };

  try {
    await room.connect(opts.url, opts.token);
    for (const track of opts.media.getTracks()) {
      await room.localParticipant.publishTrack(track, {
        source: track.kind === "video" ? Track.Source.Camera : Track.Source.Microphone,
      });
    }
  } catch (error) {
    leave();
    throw error;
  }
  return { leave };
}
