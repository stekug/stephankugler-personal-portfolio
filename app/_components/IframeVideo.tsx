interface Props {
  video: string;
  title: string;
}

export default function IframeVideo({ video, title }: Props) {
  return (
    <div className="relative mt-4 h-0 overflow-hidden pb-[56.25%]">
      <iframe
        className="absolute top-0 left-0 h-full w-full"
        title={`${title} – video`}
        src={video}
        allowFullScreen
      />
    </div>
  );
}
