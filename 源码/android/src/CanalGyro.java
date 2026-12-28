package cn.lightbreak.nanchang;

import android.hardware.Sensor;
import android.hardware.SensorManager;
import android.hardware.SensorEvent;

/** 两个模式共用同一套角速度来源，单位 rad/s。没有标准输出时用未校准数据减去设备给出的偏差。 */
final class CanalGyro {
    private CanalGyro(){}
    static Sensor find(SensorManager sensors){
        if(sensors==null)return null;
        Sensor g=sensors.getDefaultSensor(Sensor.TYPE_GYROSCOPE);
        if(g==null)g=sensors.getDefaultSensor(Sensor.TYPE_GYROSCOPE_UNCALIBRATED);
        return g;
    }
    static float axis(SensorEvent e,int n){
        float rate=e.values[n];
        if(e.sensor.getType()==Sensor.TYPE_GYROSCOPE_UNCALIBRATED&&e.values.length>n+3){
            float bias=e.values[n+3];
            if(Float.isFinite(bias))rate-=bias;
        }
        return Float.isFinite(rate)?rate:0;
    }
}
