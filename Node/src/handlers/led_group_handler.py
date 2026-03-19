from espinenode.handlers.base_handler import BaseHandler
from espinenode.handlers.digital_rgb_led_handler import DigitalRgbLedHandler


class LedGroupHandler(BaseHandler):
    def __init__(self, led_left_front_handler: DigitalRgbLedHandler, led_right_front_handler: DigitalRgbLedHandler, led_left_rear_handler: DigitalRgbLedHandler, led_right_rear_handler: DigitalRgbLedHandler):
        self.led_left_front_handler  = led_left_front_handler
        self.led_right_front_handler = led_right_front_handler
        self.led_left_rear_handler   = led_left_rear_handler
        self.led_right_rear_handler  = led_right_rear_handler

        self.is_front_leds_active : bool = False
        self.is_rear_leds_active  : bool = False

    async def handle(self, payload: dict[str, ...]) -> None:
        if 'front' in payload:
            self.is_front_leds_active = payload.get('front', False)

        if 'rear' in payload:
            self.is_rear_leds_active = payload.get('rear', False)

        if 'speed' in payload:
            speed = payload['speed']

            await self.led_left_front_handler.handle({
                'colour': 'white' if self.is_front_leds_active else 'off'
            })

            await self.led_right_front_handler.handle({
                'colour': 'white' if self.is_front_leds_active else 'off'
            })

            if speed < 0 and self.is_rear_leds_active:
                await self.led_right_rear_handler.handle({
                    'colour': 'red'
                })

                await self.led_left_rear_handler.handle({
                    'colour': 'red'
                })
            elif speed >= 0:
                await self.led_right_rear_handler.stop()
                await self.led_left_rear_handler.stop()

    async def stop(self) -> None:
        await self.led_left_front_handler.stop()
        await self.led_right_front_handler.stop()
        await self.led_left_rear_handler.stop()
        await self.led_right_rear_handler.stop()
