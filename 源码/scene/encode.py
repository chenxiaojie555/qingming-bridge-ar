"""用 FFmpeg 将同一场景的 Cycles 输出转成网页媒体。"""
from pathlib import Path
from subprocess import run
import sys
root=Path(__file__).resolve().parents[2]
dest=root/'源码'/'assets'
def ff(*args):
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','3',*args],check=True)
def plates(name,overwrite=False):
    for key in ['shore','before','high']:
        inp=root/'工作'/'预览'/(name+'-'+key+'.png')
        if not inp.exists():
            print('尚未渲染',inp.name); continue
        out=dest/(key+'.webp')
        if out.exists() and out.stat().st_mtime>inp.stat().st_mtime and not overwrite:continue
        ff('-i',str(inp),'-frames:v','1','-quality','95','-compression_level','5',str(out))
        print(out.name,out.stat().st_size)
def film(name):
    src=root/'工作'/'航行'/name
    if any(not (src/('%03d.png'%i)).exists() or (src/('%03d.png'%i)).stat().st_size<10000 for i in range(265,457)):
        raise SystemExit('先渲染全部帧 265–456')
    ff('-framerate','24','-start_number','265','-i',str(src/'%03d.png'),'-frames:v','192',
       '-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','16','-preset','slow','-threads','4',
       '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
       '-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-an',str(dest/'sail.mp4'))
if __name__=='__main__':
    if 'film' in sys.argv:film('trip')
    else:plates('master')

