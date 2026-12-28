package cn.lightbreak.nanchang;

import android.app.Activity;
import android.content.Intent;
import android.hardware.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.Locale;

/** 本地训练页只读随包资源。仅原生对战 Activity 能申请相机权限。 */
public final class CanalActivity extends Activity implements SensorEventListener {
    private static final String ROOT="https://appassets.androidplatform.net/";
    private WebView view;
    private SensorManager sensors;
    private Sensor gyro;
    private volatile boolean visible;
    private boolean useGyro,registered,launching;
    private byte[] export;
    private int sampleCount;
    private long lastSample,nowSent;
    private double gainX,gainY;
    private int lastRotation=-1;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        immersive();
        sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
        gyro=CanalGyro.find(sensors);
        view=new WebView(this);
        view.setBackgroundColor(0xff061c28);
        WebSettings web=view.getSettings();
        web.setJavaScriptEnabled(true);
        web.setDomStorageEnabled(true);
        web.setAllowFileAccess(false);
        web.setAllowContentAccess(false);
        web.setAllowFileAccessFromFileURLs(false);
        web.setAllowUniversalAccessFromFileURLs(false);
        web.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setMediaPlaybackRequiresUserGesture(false);
        web.setSupportMultipleWindows(false);
        web.setTextZoom(100);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                String url=req.getUrl().toString();
                if(url.startsWith(ROOT)&&req.getMethod().equals("GET")){
                    String f=url.substring(ROOT.length());
                    String mime=null,asset=f;
                    switch(f){
                        case "index.html":mime="text/html";break;
                        case "shore.webp":case "before.webp":case "high.webp":mime="image/webp";break;
                        case "pen.png":mime="image/png";break;
                        case "sail.mp4":mime="video/mp4";break;
                    }
                    if(mime!=null)try{
                        return new WebResourceResponse(mime,f.equals("index.html")?"UTF-8":null,getAssets().open("canal/"+asset));
                    }catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Offline",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        view.addJavascriptInterface(new LocalActions(),"CanalAndroid");
        setContentView(view);
        view.loadUrl(ROOT+"index.html");
    }
    private void immersive(){
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
        |View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        |View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)immersive();}
    private final class LocalActions {
        @JavascriptInterface public String stamp(boolean acknowledge){
            android.content.SharedPreferences prefs=getSharedPreferences("nanchang",0);
            String ticket=prefs.getString("last_ticket","");
            if(acknowledge){
                if(!prefs.getBoolean("new_ticket",false))return "";
                prefs.edit().putBoolean("new_ticket",false).apply();
            }
            return ticket;
        }
        @JavascriptInterface public void meet(int score){
            runOnUiThread(()->{
                if(launching||!visible||isFinishing())return;
                launching=true;useGyro=false;track();
                Intent i=new Intent(CanalActivity.this,ArenaActivity.class);
                i.putExtra("lights",Math.max(0,Math.min(score,999999)));
                startActivity(i);
            });
        }
        @JavascriptInterface public boolean hasGyro(){return gyro!=null;}
        @JavascriptInterface public void motion(boolean on){
            runOnUiThread(()->{useGyro=on;track();});
        }
        @JavascriptInterface public void save(String jpeg,boolean ticket){
            if(!visible||jpeg==null||jpeg.length()>8500000||!jpeg.startsWith("/9j/"))return;
            final byte[] data;
            try{data=android.util.Base64.decode(jpeg,android.util.Base64.DEFAULT);}catch(IllegalArgumentException e){return;}
            runOnUiThread(()->{
                if(export!=null||!visible||isFinishing())return;
                export=data;
                Intent picker=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/jpeg");
                picker.putExtra(Intent.EXTRA_TITLE,(ticket?"南长街·纪念票":"无锡·清名桥")+".jpg");
                try{startActivityForResult(picker,31);}catch(Exception e){export=null;toast("无法打开系统文件选择器");}
            });
        }
    }
    private void toast(String s){Toast.makeText(this,s,Toast.LENGTH_SHORT).show();}
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code!=31)return;
        byte[] bytes=export;export=null;
        if(result!=RESULT_OK||data==null||data.getData()==null)return;
        if(bytes==null){toast("请再保存一次");return;}
        new Thread(()->{
            try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"w")){
                if(out==null)throw new IOException();
                out.write(bytes);out.flush();
            }catch(Exception e){runOnUiThread(()->toast("图片未能保存"));return;}
            runOnUiThread(()->toast("图片已保存"));
        },"ticket").start();
    }
    private void track(){
        boolean active=visible&&useGyro&&gyro!=null;
        if(active==registered)return;
        lastSample=nowSent=0;gainX=gainY=sampleCount=0;lastRotation=-1;
        if(active)registered=sensors.registerListener(this,gyro,SensorManager.SENSOR_DELAY_GAME);
        else if(registered){sensors.unregisterListener(this);registered=false;}
    }
    @Override public void onAccuracyChanged(Sensor s,int a){}
    @Override public void onSensorChanged(SensorEvent event){
        if(!registered||!visible||view==null||!useGyro)return;
        long t=event.timestamp;
        int rot=getWindowManager().getDefaultDisplay().getRotation()*90;
        if(rot!=lastRotation||lastSample==0||t<=lastSample||t-lastSample>150000000L){
            gainX=gainY=sampleCount=0;lastSample=t;nowSent=t;lastRotation=rot;
        }
        lastSample=t;
        gainX+=CanalGyro.axis(event,0);gainY+=CanalGyro.axis(event,1);sampleCount++;
        if(t-nowSent<15000000L)return;
        nowSent=t;
        double x=Math.toDegrees(gainX/sampleCount),y=Math.toDegrees(gainY/sampleCount);
        gainX=gainY=sampleCount=0;
        if(!Double.isFinite(x)||!Double.isFinite(y))return;
        String command=String.format(Locale.ROOT,"window.canalTurn&&canalTurn(%.4f,%.4f,%.3f,%d)",x,y,t/1e6,rot);
        view.evaluateJavascript(command,null);
    }
    @Override public void onBackPressed(){
        if(view==null){finish();return;}
        view.evaluateJavascript("window.canalBack?canalBack():false",s->{if(!"true".equals(s)&&visible)finish();});
    }
    @Override protected void onResume(){
        super.onResume();visible=true;launching=false;
        if(view!=null){view.onResume();view.evaluateJavascript("window.canalReturn&&canalReturn()",null);}
        track();immersive();
    }
    @Override protected void onPause(){
        visible=false;track();
        if(view!=null){
            view.evaluateJavascript("window.canalPause&&canalPause()",null);
            view.onPause();
        }
        super.onPause();
    }
    @Override protected void onDestroy(){
        visible=false;track();export=null;
        if(view!=null){
            view.removeJavascriptInterface("CanalAndroid");
            ViewParent parent=view.getParent();
            if(parent instanceof ViewGroup)((ViewGroup)parent).removeView(view);
            view.destroy();view=null;
        }
        super.onDestroy();
    }
}
