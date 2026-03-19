import src.configs

from asyncio import gather, run

from espinenode.configs import ENVIRONMENT, IP_ADDRESS
from espinenode.device_controller import DeviceController
from espinenode.networks.wifi_manager import WiFiManager

from src.secrets import WIFI_PASSWORD, WIFI_SSID
from src.multiplex_dispatcher import MultiplexDispatcher


async def main():
    # WiFiManager(WIFI_SSID, WIFI_PASSWORD, 0, IP_ADDRESS if ENVIRONMENT == 'esp32' else '192.168.68.101').setup()
    WiFiManager(WIFI_SSID, WIFI_PASSWORD).setup()

    dispatcher = MultiplexDispatcher()
    controller = DeviceController(dispatcher)

    if ENVIRONMENT == 'esp32':
        from espinenode.handlers.digital_rgb_led_handler import DigitalRgbLedHandler
        from espinenode.handlers.dual_motor_handler import DualMotorHandler
        from espinenode.handlers.i2s_mic_handler import I2SMicHandler
        from espinenode.handlers.i2s_speaker_handler import I2SSpeakerHandler
        from espinenode.handlers.neo_pixel_handler import NeoPixelHandler

        from src.configs import LED_BLUE_FRONT_LEFT_PIN, LED_BLUE_FRONT_RIGHT_PIN, LED_BLUE_REAR_LEFT_PIN, LED_BLUE_REAR_RIGHT_PIN, LED_GREEN_FRONT_LEFT_PIN, LED_GREEN_FRONT_RIGHT_PIN, LED_GREEN_REAR_LEFT_PIN, LED_GREEN_REAR_RIGHT_PIN, LED_RED_FRONT_LEFT_PIN, LED_RED_FRONT_RIGHT_PIN, LED_RED_REAR_LEFT_PIN, LED_RED_REAR_RIGHT_PIN, MIC_BUFFER_SIZE, MIC_SAMPLE_RATE, MIC_SCK_PIN, MIC_SD_PIN, MIC_WS_PIN, MOTOR_IN_LEFT_1_PIN, MOTOR_IN_LEFT_2_PIN, MOTOR_IN_RIGHT_1_PIN, MOTOR_IN_RIGHT_2_PIN, NEO_PIXEL_PIN, MOTOR_PWM_LEFT_PIN, MOTOR_PWM_RIGHT_PIN, SPEAKER_DIN_PIN, SPEAKER_BUFFER_SIZE, SPEAKER_SAMPLE_RATE, SPEAKER_SCK_PIN, SPEAKER_WS_PIN, ULTRASONIC_MIN_DISTANCE_CM, ULTRASONIC_SENSOR_ECHO_PIN, ULTRASONIC_SENSOR_TRIGGER_PIN
        from src.handlers.led_group_handler import LedGroupHandler
        from src.sensors.ultrasonic_sensor import UltrasonicSensor

        dispatcher.register('motor', DualMotorHandler(MOTOR_PWM_LEFT_PIN, MOTOR_PWM_RIGHT_PIN, MOTOR_IN_LEFT_1_PIN, MOTOR_IN_LEFT_2_PIN, MOTOR_IN_RIGHT_1_PIN, MOTOR_IN_RIGHT_2_PIN))
        dispatcher.register('neo_pixel', NeoPixelHandler(NEO_PIXEL_PIN, 1))

        led_left_front_handler  = DigitalRgbLedHandler(LED_RED_FRONT_LEFT_PIN, LED_GREEN_FRONT_LEFT_PIN, LED_BLUE_FRONT_LEFT_PIN)
        led_right_front_handler = DigitalRgbLedHandler(LED_RED_FRONT_RIGHT_PIN, LED_GREEN_FRONT_RIGHT_PIN, LED_BLUE_FRONT_RIGHT_PIN)
        led_left_rear_handler   = DigitalRgbLedHandler(LED_RED_REAR_LEFT_PIN, LED_GREEN_REAR_LEFT_PIN, LED_BLUE_REAR_LEFT_PIN)
        led_right_rear_handler  = DigitalRgbLedHandler(LED_RED_REAR_RIGHT_PIN, LED_GREEN_REAR_RIGHT_PIN, LED_BLUE_REAR_RIGHT_PIN)
        led_group_handler       = LedGroupHandler(led_left_front_handler, led_right_front_handler, led_left_rear_handler, led_right_rear_handler)

        dispatcher.register('motor', led_group_handler)
        dispatcher.register('light', led_group_handler)

        mic_handler = I2SMicHandler(MIC_SD_PIN, MIC_SCK_PIN, MIC_WS_PIN, MIC_SAMPLE_RATE, MIC_BUFFER_SIZE)
        dispatcher.register('mic', mic_handler)

        speaker_handler = I2SSpeakerHandler(SPEAKER_DIN_PIN, SPEAKER_SCK_PIN, SPEAKER_WS_PIN, SPEAKER_SAMPLE_RATE, SPEAKER_BUFFER_SIZE)
        dispatcher.register('speaker', speaker_handler)

        async def ultrasonic_callback(distance: float):
            if distance < ULTRASONIC_MIN_DISTANCE_CM:
                await dispatcher.dispatch({
                    'type'    : 'motor',
                    'payload' : {
                        'forward_blocked'  : True,
                        'backward_blocked' : False,
                    },
                })

        ultrasonic_sensor = UltrasonicSensor(trigger_pin=ULTRASONIC_SENSOR_TRIGGER_PIN, echo_pin=ULTRASONIC_SENSOR_ECHO_PIN, callback=ultrasonic_callback)

        await gather(mic_handler.start(dispatcher.produce), speaker_handler.start(dispatcher.receive_queues.get), ultrasonic_sensor.start(), dispatcher.start(), controller.start(port=80 if ENVIRONMENT == 'esp32' else 5000))
    else:
        from src.handlers.echo_handler import EchoHandler

        echo_handler = EchoHandler()

        dispatcher.register('motor', echo_handler)
        dispatcher.register('neo_pixel', echo_handler)
        dispatcher.register('light', echo_handler)
        dispatcher.register('mic', echo_handler)
        dispatcher.register('speaker', echo_handler)

        await gather(dispatcher.start(), controller.start(port=80 if ENVIRONMENT == 'esp32' else 5000))


run(main())
